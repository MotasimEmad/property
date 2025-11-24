import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { DataSource, In, Repository } from "typeorm";
import { Listing } from "../../Common/entities/listing.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { ListingStatusEnum } from "../../Common/enums/listing.status.enum";
import { ListingRejectedTypesEnum } from "../../Common/enums/listing.rejected.types.enum";
import {
    createListingLog,
    featuresFilters,
    mainFilters, offPlanFilters,
    rangeFilters,
    rentalFilters
} from "../../B2C/utils/property.helper.util";
import { ConfigService } from "@nestjs/config";
import { UserReference } from "../../Common/entities/user-reference.entity";
import { ListingLogsStatusEnum } from "../enums/listing.logs.status.enum";
import { ListingLog } from "../entities/listing-log.entity";
import { Request } from "express";
import { ListingLeads } from "../entities/listing-leads.entity";
import {ListingMaterialized} from "../../Common/entities/listing.materialized.entity";

@Injectable()
export class B2BListingRepository {
    constructor(
        private dataSource: DataSource,
        @InjectRepository(Listing) private listingRepository: Repository<Listing>,
        @InjectRepository(UserReference) private userReferenceRepository: Repository<UserReference>
    ) { }

    async getPropertyLogs(id: number, page: number, limit: number) {
        const [result, total] = await this.dataSource
            .getRepository(ListingLog)
            .createQueryBuilder('logs')
            .where('logs.listingId = :id', { id })
            .orderBy('logs.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return { result, total };
    }

    async getUsers() {
        return this.userReferenceRepository.find();
    }

    async changeItemOwner(id: number, userId: string) {
        return await this.listingRepository.update(
            { id: id },
            { userId: userId }
        );
    }

    async findProperty(id: number) {
        return await this.listingRepository.findOne({ where: { id } });
    }

    async listingEditMode(id: number) {
        const listings = await this.listingRepository.findOne({
             where: { id }
        });
        return listings;
    }

    async filterProperties(page: number, limit: number, request: any) {
        const {
            status,
            rejected_type,
            purpose,
            category,
            property_status,
            completion_status,
            ownership_status,
            bedrooms,
            bathrooms,
            furnishing,
            rent_is_paid,
            rent_frequency,
            paid_by,
            sale_type,
            handover,
            pre_handover_payment,
            min_price,
            max_price,
            min_area,
            max_area,
            reference_number
        } = request.query;

        const queryBuilder = this.dataSource
            .getRepository(ListingMaterialized)
            .createQueryBuilder('listing')
            .where('listing.user_id = :user_id', { user_id: request.user.userId })

        if (status === ListingStatusEnum.ACTIVE) {
            queryBuilder.andWhere('listing.status = :status', { status: ListingStatusEnum.ACTIVE });
        } else if (status === ListingStatusEnum.INACTIVE) {
            queryBuilder.andWhere('listing.status NOT IN (:...statuses)', { statuses: [ListingStatusEnum.ACTIVE, ListingStatusEnum.REJECTED] });
        } else if (status === ListingStatusEnum.REJECTED && rejected_type === ListingRejectedTypesEnum.MODERATION_FAILED) {
            queryBuilder.andWhere('listing.status = :status', { status: ListingStatusEnum.REJECTED }).andWhere('listing.rejected_type = :rejected_type', { rejected_type: ListingRejectedTypesEnum.MODERATION_FAILED });
        } else if (status === ListingStatusEnum.REJECTED && rejected_type === ListingRejectedTypesEnum.INVALID_PERMITS) {
            queryBuilder.andWhere('listing.status = :status', { status: ListingStatusEnum.REJECTED }).andWhere('listing.rejected_type = :rejected_type', { rejected_type: ListingRejectedTypesEnum.INVALID_PERMITS });
        }

        if (purpose) {
            queryBuilder.andWhere('listing.purpose = :purpose', { purpose });
        }

        if (property_status) {
            queryBuilder.andWhere('listing.property_status = :property_status', { property_status });
        }

        let categoriesIds: any;
        if (category) {
            categoriesIds = category.split(',').map((id: string) => parseInt(id)).filter(Boolean);
            if (categoriesIds.length) {
                queryBuilder.andWhere('listing.category_path_id IN (:...categoriesIds)', { categoriesIds });
            }
        }

        // Apply additional filters
        mainFilters(queryBuilder, completion_status, ownership_status, reference_number);
        rangeFilters(queryBuilder, min_price, max_price, min_area, max_area);
        featuresFilters(queryBuilder, bedrooms, bathrooms, furnishing);
        rentalFilters(queryBuilder, rent_is_paid, rent_frequency, paid_by);
        offPlanFilters(queryBuilder, sale_type, handover, pre_handover_payment);

        // Pagination
        queryBuilder.skip((page - 1) * limit).take(limit);

        // Execute query
        const [result, total] = await queryBuilder.getManyAndCount();

        return { result, total };
    }

    async getLeads(page: number, limit: number, request: Request, user: UserReference) {
        const {
            type
        } = request.query;

        const queryBuilder = this.dataSource
            .getRepository(ListingLeads)
            .createQueryBuilder('listing_leads')
            .leftJoinAndSelect('listing_leads.userReference', 'userReference')
            .leftJoinAndSelect('listing_leads.listing', 'listing');

        if (type) {
            queryBuilder.andWhere('listing_leads.type = :type', { type });
        }

        // if (user.role === 'admin') {
        //     queryBuilder.andWhere('listing_leads.userParentId = :userParentId', { userId: user?.userId });
        // } else if (user.role === 'agent') {
        //     queryBuilder.andWhere('listing_leads.userId = :userId', { userId: user?.userId });
        // }

        queryBuilder.skip((page - 1) * limit).take(limit);

        const [result, total] = await queryBuilder.getManyAndCount();
        return { result, total };
    }

    async deActivateListings(ids: [], status: string) {
        return this.dataSource.transaction(async (manager) => {
            const listings = await manager.findBy(Listing, { id: In(ids) });

            if (listings.length === 0) {
                throw new HttpException('No listings found for the provided IDs.', HttpStatus.NOT_FOUND);
            }

            for (const listing of listings) {
                listing.status = status;
                await manager.save(listing);
                await createListingLog(ListingLogsStatusEnum.UPDATElOG, listing, this.dataSource);
            }

            await this.dataSource.query('REFRESH MATERIALIZED VIEW listing_materialized')
            return { message: 'Listings Status updated successfully.' };
        });
    }
}
