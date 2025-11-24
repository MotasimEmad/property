import { ViewColumn, ViewEntity } from 'typeorm';

@ViewEntity({ name: 'listing_materialized', synchronize: false })
export class ListingMaterialized {
    @ViewColumn()
    id: number;

    @ViewColumn()
    object_id: string;

    @ViewColumn()
    product_mirror_id: string;

    @ViewColumn({ name: 'user_id' })
    userId: string;

    @ViewColumn()
    at_reference_number: string;

    @ViewColumn()
    at_title: string;

    @ViewColumn()
    at_description: string;

    @ViewColumn()
    area: number;

    @ViewColumn()
    price: number;

    @ViewColumn()
    currency: string;

    @ViewColumn()
    status: string;

    @ViewColumn()
    auto_renew: boolean;

    @ViewColumn()
    is_featured: boolean;

    @ViewColumn()
    created_at: Date;

    @ViewColumn()
    updated_at: Date;

    @ViewColumn({ name: 'category_path_id' })
    category_path_id: number;

    @ViewColumn({ name: 'purpose' })
    purpose: number;

    @ViewColumn()
    category_name: string;

    @ViewColumn()
    category_path: string;

    @ViewColumn()
    bedrooms: number;

    @ViewColumn()
    bathrooms: number;

    @ViewColumn()
    furnishing: string;

    @ViewColumn()
    rent_is_paid: string;

    @ViewColumn()
    rent_frequency: string;

    @ViewColumn()
    sale_type: string;

    @ViewColumn()
    handover: string;

    @ViewColumn()
    pre_handover_payment: string;

    @ViewColumn({ name: 'media_json' })
    mediaJson: any[];

    @ViewColumn()
    rejected_type: string;

    @ViewColumn()
    address: string;

    @ViewColumn()
    at_unit_number: number;

    @ViewColumn()
    amenities: any;

    @ViewColumn()
    posted_at: Date;
}
