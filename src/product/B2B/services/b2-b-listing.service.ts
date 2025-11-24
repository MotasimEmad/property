import {HttpException, HttpStatus, Injectable} from '@nestjs/common';
import {
  formatListings
} from "../../Common/utils/property-response.util";
import {PaginationService} from "../../Common/services/pagination.service";
import {B2BListingRepository} from "../repositories/b2-b-listing-repository.service";
import {ListingOwnerDto} from "../dto/listing_owner.dto";
import {DataSource, Repository} from "typeorm";
import {ConfigService} from "@nestjs/config";
import {InjectRepository} from "@nestjs/typeorm";
import {UserReference} from "../../Common/entities/user-reference.entity";
import {ListingLogsStatusEnum} from "../enums/listing.logs.status.enum";
import {ListingLog} from "../entities/listing-log.entity";
import {ListingStatusEnum} from "../../Common/enums/listing.status.enum";
import {Request} from "express";
import {DeactivateListingsDto} from "../dto/deactive-listing.dto";
import {Options} from "../../../sdk/core/entity/filters/option.entity";

@Injectable()
export class B2BListingService {
  constructor(
      private readonly configService: ConfigService,
      private readonly dataSource: DataSource,
      private readonly listingRepository: B2BListingRepository,
      private readonly paginationService: PaginationService,
      @InjectRepository(UserReference) private userReferenceRepository: Repository<UserReference>,
      @InjectRepository(ListingLog) private listingLogRepository: Repository<ListingLog>,
      @InjectRepository(Options) private optionsRepository: Repository<Options>
  ){}

  async getPropertyLogs(page: number, limit: number, id: number, request: Request) {
    const { result: logs, total } = await this.listingRepository.getPropertyLogs(id, page, limit);

    const createdLog = logs.find(log => log.action === ListingLogsStatusEnum.CREATElOG);
    // const otherLogs = logs.filter(log => log.action !== ListingLogsStatusEnum.CREATElOG);
    const meta = { created_at: createdLog?.created_at };
    const activities = logs.map(log => ({
      id: log.id,
      action: log.action,
      description: log.description,
      created_at: log.created_at,
    }));

    const url = new URL(`${request.protocol}://${request.get('host')}${request.originalUrl}`);
    url.searchParams.set('page', page.toString());
    url.searchParams.set('limit', limit.toString());
    const baseUrl = url.toString();

    return this.paginationService.paginate(activities, total, page, limit, baseUrl, {
      meta: meta,
    });
  }

  async getUsers() {
    const users = await this.listingRepository.getUsers();
    return users.map(user => ({
      id: user.userId,
      first_name: user.firstName || null,
      last_name: user.lastName || null,
      email: user.email || null,
      profile_picture: user.profile_picture || null,
      role: user.role || null,
      type: user.type || null,
      image: null,
      public_id: null,
      dob: null
    }));
  }

  async getLicensedCategories(req: any) {
    const { user } = req;
    const userId = user?.userId

    // 1. Get licensed paths
    const licensedPathsResult = await this.dataSource.query(
      `
          SELECT cp.path
          FROM user_category_licenses ucl
                 JOIN category_path cp ON cp.id = ucl.category_path_id
          WHERE ucl.user_id = $1
        `,
      [userId]
    );

    if (!licensedPathsResult.length) {
      return { categories: [], exclude_attributes: [] };
    }

    const licensedPaths = licensedPathsResult.map(p => p.path);

    // 2. Prepare values and conditions for subpaths + parent paths
    const subConditions = licensedPaths.map((_, i) => `cp.path <@ $${i + 1}`);
    const parentConditions = licensedPaths.map((_, i) => `cp.path @> $${licensedPaths.length + i + 1}`);
    const allConditions = [...subConditions, ...parentConditions].join(' OR ');
    const values = [...licensedPaths, ...licensedPaths];

    // 3. Fetch all related category paths
    const allCategories = await this.dataSource.query(
      `
          SELECT cp.id, cp.path
          FROM category_path cp
          WHERE ${allConditions}
          ORDER BY nlevel(cp.path)
        `,
      values
    );

    // 4. Build category tree
    const idMap = new Map<string, any>();
    const rootNodes: any[] = [];

    for (const cat of allCategories) {
      const path = cat.path;
      const pathParts = path.split('.');
      const node = { id: cat.id, sub_categories: [] };
      idMap.set(path, node);

      const parentPath = pathParts.slice(0, -1).join('.');
      const parentNode = idMap.get(parentPath);

      if (parentNode) {
        parentNode.sub_categories.push(node);
      } else {
        rootNodes.push(node);
      }
    }

    // 5. Get excluded attribute IDs for user
    const excludedAttributesResult = await this.dataSource.query(
      `
          SELECT la.attribute_id
          FROM except_attribute_license eal
                 JOIN licensed_attribute la ON la.id = eal.licensed_attribute_id
          WHERE eal.user_id = $1
        `,
      [userId]
    );

    const excludeAttributes = excludedAttributesResult.map(row => row.attribute_id);

    return {
      categories: rootNodes,
      exclude_attributes: excludeAttributes ? [] : excludeAttributes,
    };
  }

  async filterProperties(page: number, limit: number, request: any) {
    const { result, total } =  await this.listingRepository.filterProperties(page, limit, request);

    const status = request.query.status as string || ListingStatusEnum.ACTIVE;
    const rejected_type = request.query.rejected_type as string || '';
    const listingBaseUrl: any = this.configService.get<string>('LISTING_URL');
    const formattedData = await formatListings(result, status, rejected_type, this.userReferenceRepository, this.listingLogRepository, this.optionsRepository, listingBaseUrl);

    const url = new URL(`${request.protocol}://${request.get('host')}${request.originalUrl}`);
    url.searchParams.set('page', page.toString());
    url.searchParams.set('limit', limit.toString());

    const baseUrl = url.toString();

    return this.paginationService.paginate(formattedData, total, page, limit, baseUrl);
  }

  async changeListingOwner(listingOwnerDto: ListingOwnerDto) {
    for (const id of listingOwnerDto.ids) {
      const property = await this.listingRepository.findProperty(+id);
      if (!property) {
        throw new HttpException('Property not found!', HttpStatus.NOT_FOUND);
      }

      await this.listingRepository.changeItemOwner(+id, listingOwnerDto.userId);
    }
  }

  async listingEditMode(id: number) {
    const listing = await this.listingRepository.listingEditMode(id);
    // Transform the media items to include base URL
    const baseUrl = this.configService.get<string>('S3_BASE_URL')

    // Check if listingMedia is an array or single entity
    const mediaWithBaseUrl = Array.isArray(listing?.listingMedia)
      ? listing.listingMedia.map(media => ({
        id: media?.id,
        url: media?.original_url,
        base_url: baseUrl,
      }))
      : listing?.listingMedia
        ? {
          id: listing.listingMedia?.id,
          url: listing.listingMedia?.original_url,
          base_url: baseUrl,
        }
        : null;


    return {
      // Listing
      id: listing?.id,
      userId: listing?.userId,
      at_reference_number: listing?.at_reference_number,
      media: mediaWithBaseUrl, // Use the transformed media
      at_title: listing?.at_title,
      at_description: listing?.at_description,
      // Rest of properties remain the same
      area: listing?.area,
      price: listing?.price,
      currency: listing?.currency,
      auto_renew: listing?.auto_renew,
      is_featured: listing?.is_featured,
      property_type: listing?.propertyType?.id,
      occupancy_status: listing?.occupancyStatus?.id,
      created_at: listing?.created_at,
      at_permit_number: listing?.at_permit_number,
      at_other_facilities: listing?.at_other_facilities,

      // Building details
      at_completion_year: listing?.buildingDetails?.at_completion_year,
      at_flooring: listing?.buildingDetails?.at_flooring,
      at_elevators_in_building: listing?.buildingDetails?.at_elevators_in_building,
      at_total_floors: listing?.buildingDetails?.at_total_floors,
      at_view: listing?.buildingDetails?.at_view,
      at_floor: listing?.buildingDetails?.at_floor,
      at_parking_spaces: listing?.buildingDetails?.at_parking_spaces,

      // Buy details
      financing_availability: listing?.buyDetails?.financingAvailable,
      at_financing_institute_names: listing?.buyDetails?.at_financing_institute_names,

      // Rental details
      rent_frequency: Number(listing?.rentalDetails?.rentFrequency?.id) || null,
      at_minimum_contract_period: Number(listing?.rentalDetails?.at_min_contract_period) || null,
      at_vacating_notice_period: Number(listing?.rentalDetails?.at_vacating_notice_period) || null,
      at_maintenance_fee: Number(listing?.rentalDetails?.at_maintenance_fee) || null,
      rent_is_paid: Number(listing?.rentalDetails?.rentIsPaid?.id) || null,
      paid_by: Number(listing?.rentalDetails?.paidBy?.id) || null,

      // Features details
      at_other_main_features: listing?.listingFeatures?.at_other_main_features,
      pet_policy: listing?.listingFeatures?.pet_policy,
      at_other_rooms: listing?.listingFeatures?.at_other_rooms,
      at_land_area: listing?.listingFeatures?.at_land_area,
      bedrooms: listing?.listingFeatures?.bedrooms?.id,
      bathrooms: listing?.listingFeatures?.bathrooms?.id,
      furnishing: listing?.listingFeatures?.furnishing?.id,
      amenities: listing?.listingFeatures?.amenities,

      // Off-Plan details
      at_expected_completion_date: listing?.offPlanDetails?.at_expected_completion_date,
      sale_type: Number(listing?.offPlanDetails?.saleType) || null,
      at_dld_waiver: listing?.offPlanDetails?.at_dld_waiver,
      at_original_price: listing?.offPlanDetails?.at_original_price,
      at_amount_paid_so_far: listing?.offPlanDetails?.at_amount_paid_so_far,
      handover: Number(listing?.offPlanDetails?.handover) || null,
      pre_handover_payment: Number(listing?.offPlanDetails?.preHandoverPayment) || null,
      project_status: Number(listing?.offPlanDetails?.projectStatus) || null,
      project_completion: Number(listing?.offPlanDetails?.projectCompletion) || null,

      // Address details
      location_id: listing?.location_id,
      address_id: listing?.address_id,
      city_id: listing?.city_id,
      address: listing?.address,
      additional_address: listing?.additional_address,
      at_unit_number: listing?.at_unit_number,

      // NearBy details
      at_nearby_school: listing?.nearByPlaces?.at_nearby_school,
      at_nearby_hospital: listing?.nearByPlaces?.at_nearby_hospital,
      at_nearby_shopping_mall: listing?.nearByPlaces?.at_nearby_shopping_mall,
      at_distance_from_airport: listing?.nearByPlaces?.at_distance_from_airport,
      at_nearby_public_transport: listing?.nearByPlaces?.at_nearby_public_transport,
      at_other_nearby_places: listing?.nearByPlaces?.at_other_nearby_places
    };
  }

  async getLeads(page: number, limit: number, request: any) {
    const { user } = request;
    const { result, total } = await this.listingRepository.getLeads(page, limit, request, user);

    const listingBaseUrl = this.configService.get<string>('S3_BASE_URL');
    const formattedData = await Promise.all(result.map(async (lead) => {
      const mediaItems = Array.isArray(lead?.listing?.listingMedia)
        ? lead?.listing?.listingMedia
        : (lead?.listing?.listingMedia ? [lead?.listing?.listingMedia] : []);

      const mediaWithUrls = mediaItems.map((media: any) => {
        return {
          id: media.id,
          url: `${listingBaseUrl}${media.url}`,
          position: media.position
        };
      });

      return {
        id: lead.id,
        details: lead.details,
        message: lead.message,
        item: {
          id: lead.listing?.id,
          media: mediaWithUrls,
          title: lead.listing?.at_title,
          address: lead.listing?.address,
          price: lead.listing?.price,
          currency: lead.listing?.currency,
          reference_number: lead.listing?.at_reference_number,
        },
        user_name: `${lead.userReference?.firstName} ${lead.userReference?.lastName}`,
        created_at: lead.created_at,
      };
    }));

    const url = new URL(`${request.protocol}://${request.get('host')}${request.originalUrl}`);
    url.searchParams.set('page', page.toString());
    url.searchParams.set('limit', limit.toString());

    const baseUrl = url.toString();

    return this.paginationService.paginate(formattedData, total, page, limit, baseUrl);
  }

  async deActivateListings(deActivateListingsDto: DeactivateListingsDto) {
    const { ids, status } = deActivateListingsDto;
    return await this.listingRepository.deActivateListings(ids, status);
  }
}