import { SelectQueryBuilder } from "typeorm";
import { PropertySortableColumns } from "../enums/listing.sortable.columns.enum";

export function applySorting(
    query: SelectQueryBuilder<any>,
    sortBy: string,
): SelectQueryBuilder<any> {
    switch (sortBy) {
        case PropertySortableColumns.NEWEST_TO_OLDEST:
            return query.orderBy('listing.created_at', 'DESC', 'NULLS LAST');
        case PropertySortableColumns.OLDEST_TO_NEWEST:
            return query.orderBy('listing.created_at', 'ASC', 'NULLS LAST');
        case PropertySortableColumns.PRICE_HIGH_TO_LOW:
            return query.orderBy('listing.price', 'DESC', 'NULLS LAST');
        case PropertySortableColumns.PRICE_LOW_TO_HIGH:
            return query.orderBy('listing.price', 'ASC', 'NULLS LAST');
        default:
            return query.orderBy('listing.created_at', 'DESC', 'NULLS LAST');
    }
}
