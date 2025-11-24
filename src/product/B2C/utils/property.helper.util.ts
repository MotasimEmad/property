import { DataSource } from "typeorm";
import { Listing } from "../../Common/entities/listing.entity";
import { ListingLog } from "../../B2B/entities/listing-log.entity";
import { ListingLogsStatusEnum } from "src/product/B2B/enums/listing.logs.status.enum";

export function mainFilters(queryBuilder, completion_status, ownership_status, reference_number?: string) {
    if (completion_status) {
        const completionStatusIds = (completion_status as string).split(',').map(id => parseInt(id));
        if (completionStatusIds.length) {
            queryBuilder.andWhere('listing.completion_status IN (:...completionStatusIds)', { completionStatusIds });
        }
    }

    if (ownership_status) {
        const ownershipStatusIds = (ownership_status as string).split(',').map(id => parseInt(id));
        if (ownershipStatusIds.length) {
            queryBuilder.andWhere('listing.ownership_status IN (:...ownershipStatusIds)', { ownershipStatusIds });
        }
    }

    if (reference_number) {
        queryBuilder.andWhere('listing.at_reference_number = :reference_number', { reference_number });
    }
}
export function rangeFilters(queryBuilder, min_price, max_price, min_area, max_area) {
    if (min_price || max_price) {
        queryBuilder.andWhere('listing.price BETWEEN :minPrice AND :maxPrice', {
            minPrice: min_price || 0,
            maxPrice: max_price || 999999999,
        });
    }

    if (min_area || max_area) {
        queryBuilder.andWhere('listing.area BETWEEN :minArea AND :maxArea', {
            minArea: min_area || 0,
            maxArea: max_area || 999999,
        });
    }
}

export function featuresFilters(queryBuilder, bedrooms, bathrooms, furnishing) {
    if (bedrooms) {
        const bedroomsIds = (bedrooms as string).split(',').map(id => parseInt(id));
        if (bedroomsIds.length) {
            queryBuilder.andWhere('listing.bedrooms IN (:...bedroomsIds)', { bedroomsIds });
        }
    }

    if (bathrooms) {
        const bathroomIds = (bathrooms as string).split(',').map(id => parseInt(id));
        if (bathroomIds.length) {
            queryBuilder.andWhere('listing.bathrooms IN (:...bathroomIds)', { bathroomIds });
        }
    }

    if (furnishing) {
        queryBuilder.andWhere('listing.furnishing = :furnishing', { furnishing });
    }
}

export function rentalFilters(queryBuilder, rent_is_paid, rent_frequency, paid_by) {
    if (rent_is_paid) {
        const rentIsPaidIds = (rent_is_paid as string).split(',').map(id => parseInt(id));
        if (rentIsPaidIds.length) {
            queryBuilder.andWhere('listing.rent_is_paid IN (:...rentIsPaidIds)', { rentIsPaidIds });
        }
    }

    if (rent_frequency) {
        const rentFrequencyIds = (rent_frequency as string).split(',').map(id => parseInt(id));
        if (rentFrequencyIds.length) {
            queryBuilder.andWhere('listing.rent_frequency IN (:...rentFrequencyIds)', { rentFrequencyIds });
        }
    }


    if (paid_by) {
        const paidByIds = (paid_by as string).split(',').map(id => parseInt(id));
        if (paidByIds.length) {
            queryBuilder.andWhere('listing.paid_by IN (:...paidByIds)', { paidByIds });
        }
    }
}

export function offPlanFilters(queryBuilder, sale_type, handover, pre_handover_payment) {
    if (sale_type) {
        queryBuilder.andWhere('listing.sale_type = :sale_type', { sale_type });
    }

    if (handover) {
        const handoverIds = (handover as string).split(',').map(id => parseInt(id));
        if (handoverIds.length) {
            queryBuilder.andWhere('listing.handover IN (:...handoverIds)', { handoverIds });
        }
    }

    if (pre_handover_payment) {
        const preHandoverPaymentIds = (handover as string).split(',').map(id => parseInt(id));
        if (preHandoverPaymentIds.length) {
            queryBuilder.andWhere('listing.pre_handover_payment IN (:...preHandoverPaymentIds)', { preHandoverPaymentIds });
        }
    }
}

export async function refreshMaterializedView(dataSource: DataSource) {
    await dataSource.query('REFRESH MATERIALIZED VIEW listing_materialized');
}

export async function createListingLog(status: string, listing: Listing, dataSource: DataSource) {
    const listingLogRepo = dataSource.getRepository(ListingLog);
    let description = '';
    if (status === ListingLogsStatusEnum.CREATElOG) {
        description = `Listing created`;
    } else if (status === ListingLogsStatusEnum.UPDATElOG) {
        description = `Listing updated`;
    } else if (status === ListingLogsStatusEnum.REFRESHlOG) {
        description = `Listing refreshed`;
    } else {
        description = `Listing status changed to ${status}`;
    }

    await listingLogRepo.save({
        status,
        description,
        listing,
        created_at: new Date()
    });
}
