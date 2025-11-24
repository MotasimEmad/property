export enum PropertySortableColumns {
    DEFAULT = 'default',
    NEWEST_TO_OLDEST = 'newest_to_oldest',
    OLDEST_TO_NEWEST = 'oldest_to_newest',
    PRICE_HIGH_TO_LOW = 'price_high_to_low',
    PRICE_LOW_TO_HIGH = 'price_low_to_high',
}

export const SortingOptions = [
    { id: PropertySortableColumns.DEFAULT, value: 'Popular' },
    { id: PropertySortableColumns.NEWEST_TO_OLDEST, value: 'Newest To Oldest' },
    { id: PropertySortableColumns.OLDEST_TO_NEWEST, value: 'Oldest To Newest' },
    { id: PropertySortableColumns.PRICE_HIGH_TO_LOW, value: 'Price: High to Low' },
    { id: PropertySortableColumns.PRICE_LOW_TO_HIGH, value: 'Price: Low to High' },
];
