import { HttpException, Injectable } from '@nestjs/common';
import { B2CListingRepository } from "../repositories/b2-c-listing-repository.service";
import { generateDetailsUrl, getSpecifications, listingSpecication } from "../../Common/utils/property-response.util";
import { PaginationService } from "../../Common/services/pagination.service";
import { Request } from 'express';
import { DataSource, In, Repository } from "typeorm";
import { CategoryPath } from "../../../sdk/core/entity/category/category-path.entity";
import { Container } from "../../../sdk/core/entity/form/container.entity";
import { groupContainersByCategoryPath } from "./format";
import { Field } from "../../../sdk/core/entity/form/field.entites";
import { OptionCheck } from "../../../sdk/core/entity/form/option-check.entity";
import { Options } from "../../../sdk/core/entity/filters/option.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { ConfigService } from "@nestjs/config";
import { UserReference } from "../../Common/entities/user-reference.entity";
import { ListingAddLeadsDto } from "../../Common/dto/listing_add_leads.dto";
import { SaveSearchDto } from "../../Common/dto/save-search.dto";
import { SortingOptions } from 'src/product/Common/enums/listing.sortable.columns.enum';

@Injectable()
export class B2CListingService {
  constructor(
    private readonly configService: ConfigService,
    private readonly listingRepository: B2CListingRepository,
    private readonly paginationService: PaginationService,
    private readonly dataSource: DataSource,
    @InjectRepository(Options)
    private readonly optionsRepository: Repository<Options>,
    @InjectRepository(UserReference)
    private readonly userReferenceRepository: Repository<UserReference>
  ) { }

  getNewListingMenu() {
    return [
      {
        name: "Property for Rent",
        icon_url: "https://staging.5ynd.net/images/categories/commercial-properties.png",
        path: "rent",
        module: "properties",
        form_endpoint: "b2c/container/form",
        submit_endpoint: "b2c/add_new",
        options: []
      },
      {
        name: "Property for Buy",
        icon_url: "https://staging.5ynd.net/images/categories/commercial-properties.png",
        path: "buy",
        module: "properties",
        form_endpoint: "b2c/container/form",
        submit_endpoint: "b2c/add_new",
        options: []
      }
    ];
  }

  async getPropertyMenus(dynamicPath: string) {
    const pathSegments = dynamicPath.split('/').filter(Boolean);
    const categories = await this.listingRepository.getPropertyCategories(pathSegments);

    const formatCategory = (category: any): any => ({
      id: category.id,
      name: category.category.name,
      slug: 'properties/' + category.path.replace(/\./g, '/'),
      sub_categories: Array.isArray(category.sub_categories)
        ? category.sub_categories.map(formatCategory)
        : []
    });

    const resultMap = Array.isArray(categories)
      ? categories.map(formatCategory)
      : [];

    return {
      endpoints: {
        form_endpoint: "b2c/container/form",
        submit_endpoint: "b2c/add_new"
      },
      slug: `properties/${pathSegments.join('/')}`,
      categories: resultMap
    };
  }

  async deleteProperty(id: number, request: any) {
    const { user } = request;
    return await this.listingRepository.deleteProperty(id, user.userId);
  }

  async deactivateListings(ids: number[], status: 'active' | 'inactive', request: any) {
    const { user } = request;
    return await this.listingRepository.deActivateListings(ids, user.userId, status);
  }


  // Uses async * (async generator) → Allows streaming each result one at a time instead of loading all data into memory
  async filterProperties(page: number, limit: number, request: Request) {
    try {
      const { result, total } = await this.listingRepository.filterProperties(page, limit, request);

      const url = new URL(`${request.protocol}://${request.get('host')}${request.originalUrl}`);
      url.searchParams.set('page', page.toString());
      url.searchParams.set('limit', limit.toString());

      return this.paginationService.paginate(result, total, page, limit, url.toString(), {
        sort_by: SortingOptions,
      });

    } catch (error) {
      console.error('Error in filterProperties controller:', {
        page,
        limit,
        error: error.message,
        stack: error.stack
      });
      throw new HttpException('Failed to filter properties', 500);
    }
  }

  async getPropertyDetailsFromS3(s3Key: string) {
    return await this.listingRepository.getPropertyDetailsFromS3(s3Key);
  }

  async listingEditMode(id: number) {
    const listing = await this.listingRepository.listingEditMode(id);

    // Transform the media items to include base URL
    const baseUrl = this.configService.get<string>('S3_BASE_URL')

    // Check if listingMedia is an array or single entity
    const mediaWithBaseUrl = Array.isArray(listing?.listingMedia)
      ? listing.listingMedia.map(media => ({
        id: media?.id,
        key: media?.original_url,
        url: `${baseUrl}${media?.original_url}`,
      }))
      : listing?.listingMedia
        ? {
          id: listing.listingMedia?.id,
          key: listing.listingMedia?.original_url,
          url: `${baseUrl}${listing.listingMedia?.original_url}`,
        }
        : null;

    const documents = Array.isArray(listing?.at_documents)
      ? listing.at_documents.map((doc: any) => ({
        type: doc.type,
        data: {
          key: doc.key,
          url: doc.key ? `${baseUrl}${doc.key}` : null,
          file_name: doc.data?.file_name || doc.file_name
        }
      }))
      : listing?.at_documents && typeof listing.at_documents === 'object' && 'key' in listing.at_documents && 'type' in listing.at_documents
        ? {
          type: (listing.at_documents as any).type,
          data: {
            key: (listing.at_documents as any).key,
            url: (listing.at_documents as any).key ? `${baseUrl}${(listing.at_documents as any).key}` : null,
            file_name: (listing.at_documents as any).data?.file_name || (listing.at_documents as any).file_name
          }
        }
        : null;

    return {
      // Listing
      id: listing?.id,
      at_reference_number: listing?.at_reference_number,
      at_media: mediaWithBaseUrl, // Use the transformed media
      at_documents: documents,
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
      at_property_business_center: listing?.listingFeatures?.at_property_business_center,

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

  async getSimilarProperties(id: number) {
    const listings = await this.listingRepository.getSimilarProperties(id);

    return await Promise.all(listings.map(async (listing) => {

      const owner = await this.userReferenceRepository.findOne({
        where: { userId: listing.userId },
      });

      const ownerInfo = {
        id: owner?.userId,
        first_name: owner?.firstName,
        last_name: owner?.lastName,
        email: owner?.email,
        profile_picture: owner?.profile_picture
      };

      const mediaItems = Array.isArray(listing.listingMedia)
        ? listing.listingMedia
        : (listing.listingMedia ? [listing.listingMedia] : []);

      const listingBaseUrl = this.configService.get<string>('S3_BASE_URL');

      const mediaWithUrls = mediaItems
        .sort((a, b) => a.position - b.position) // Sort in ascending order
        .map(media => `${listingBaseUrl}${media.thumbnail_url}`)

      return {
        id: listing.id,
        object_id: listing.cdn_key,
        product_mirror_id: listing.product_mirror_id,
        media: mediaWithUrls,
        title: listing.at_title,
        category: {
          id: listing?.categoryPath?.id ?? null,
          label: listing?.categoryPath?.category?.name ?? null,
          path: listing?.categoryPath?.path?.replace(/\./g, '/') ?? null,
        },
        specifications: await getSpecifications(listing), // await if async
        path: `properties/${listing?.categoryPath?.path?.replace(/\./g, '/')}/details/${listing?.cdn_key}`,
        module: 'properties',
        owner: ownerInfo,
        address: {
          latitude: 17.151145,
          longitude: 54.019385,
          address: listing.address,
          unit_number: listing.at_unit_number,
        },
        price: listing.price,
        rent_frequency: listing?.rentalDetails?.rentFrequency?.value ?? null,
        currency: listing.currency,
        reference_number: listing.at_reference_number,
        slug: generateDetailsUrl(listing.id),
        created_at: listing.created_at,
      };
    }));
  }

  async getFeaturedProperty(request: Request) {
    const result = await this.listingRepository.getFeaturedProperty(request);
    const listings = Array.isArray(result.result) ? result.result : [];

    return listings.map(async listing => {
      // For mediaJson, which is already an array
      const listingBaseUrl = this.configService.get<string>('S3_BASE_URL');

      const owner = await this.userReferenceRepository.findOne({
        where: { userId: listing.userId },
      });

      const ownerInfo = {
        id: owner?.userId,
        first_name: owner?.firstName,
        last_name: owner?.lastName,
        email: owner?.email,
        profile_picture: owner?.profile_picture
      };

      const mediaWithUrls = listing.mediaJson
        .sort((a, b) => a.position - b.position) // Sort in ascending order
        .map(media => `${listingBaseUrl}${media.thumbnail_url}`)

      return {
        id: listing.id,
        object_id: listing.object_id,
        product_mirror_id: listing.product_mirror_id,
        media: mediaWithUrls,
        title: listing.at_title,
        category: {
          id: listing?.category_path_id,
          label: listing?.category_name,
          path: listing?.category_path.replace(/\./g, '/')
        },
        path: `properties/${listing?.category_path.replace(/\./g, '/')}/details/${listing?.object_id}`,
        specifications: getSpecifications(listing),
        module: 'properties',
        owner: ownerInfo,
        address: {
          latitude: 17.151145,
          longitude: 54.019385,
          address: listing.address,
          unit_number: listing.at_unit_number
        },
        price: listing.price,
        currency: listing.currency,
        reference_number: listing.at_reference_number,
        slug: generateDetailsUrl(listing.id),
        created_at: listing.created_at,
      };
    });
  }

  async addLeads(listingAddLeadsDto: ListingAddLeadsDto, user: UserReference) {
    const enrichedData = {
      ...listingAddLeadsDto,
      userId: user.userId,
    };
    await this.listingRepository.addLeads(enrichedData);
    return { message: 'Leads created Sucessfully' };
  }

  async saveSearch(saveSearchDto: SaveSearchDto, user: UserReference) {
    const enrichedData = {
      ...saveSearchDto,
      userId: user.userId,
    };

    return await this.listingRepository.saveSearch(enrichedData);
  }

  // --------------------------------------------------------------------------------------------------------------- //
  async getCategoryPathGroups(): Promise<any> {
    const categoryPathRepo = this.dataSource.getRepository(CategoryPath);
    const containerRepo = this.dataSource.getRepository(Container);

    const categoryPaths = await categoryPathRepo.find();
    const containers = await containerRepo.find();

    return groupContainersByCategoryPath(categoryPaths, containers);
  }

  async getFieldsWithShowIf() {
    const fieldRepository = this.dataSource.getRepository(Field);
    const fields = await fieldRepository.find();

    const optionRepo = this.dataSource.getRepository(OptionCheck);

    const optionChecks = await optionRepo
      .createQueryBuilder("oc")
      .leftJoinAndSelect("oc.fieldOptionMap", "fieldOptionMap")
      .leftJoinAndSelect("fieldOptionMap.field", "field")
      .getMany();

    const showIfMap = {};

    for (const oc of optionChecks) {
      const fieldId = oc.field_id;
      const checkFieldId = String(oc.check_field_id);
      const optionId = oc.option_id;

      if (!showIfMap[fieldId]) {
        showIfMap[fieldId] = {};
      }

      if (!showIfMap[fieldId][checkFieldId]) {
        showIfMap[fieldId][checkFieldId] = [];
      }

      showIfMap[fieldId][checkFieldId].push(optionId);
    }


    return fields.map(field => {
      return {
        ...field,
        show_if: showIfMap[field.id] || undefined,
      };
    });
  }

  // -------------------------------------------------------------------------------------------------------------- //

  async addToFavourite(userId: string, productId: string) {
    return await this.listingRepository.addToFavourite(userId, productId);
  }

  async deleteFavourite(userId: string, productId: string) {
    return await this.listingRepository.deleteFavourite(userId, productId);
  }
}