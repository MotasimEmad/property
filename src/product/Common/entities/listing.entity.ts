import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { ListingRentalDetails } from "./listing-rental-details.entity";
import { ListingBuyDetails } from "./listing-buy-details.entity";
import { ListingOffPlanDetails } from "./listing-off-plan-details.entity";
import { ListingNearByPlaces } from "./listing-near-by-places.entity";
import { ListingBuildingDetails } from "./listing-building-details.entity";
import { ListingRejectDetails } from "./listing-reject-details.entity";
import { ListingDatesDetails } from "./listing-dates-details.entity";
import { ListingMedia } from "./listing-media.entity";
import { CategoryPath } from "../../../sdk/core/entity/category/category-path.entity";
import { Options } from "../../../sdk/core/entity/filters/option.entity";
import { ListingFeatures } from "./listing-features.entity";
import { ListingLog } from "../../B2B/entities/listing-log.entity";
import { DocumentDto } from "../dto/media.dto";

@Entity('products')
export class Listing {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    product_mirror_id: string;

    @Column()
    userId: string;

    @Column({ nullable: true })
    cdn_key: string;

    @Column({ unique: true })
    at_reference_number: string;

    @Column()
    at_title: string;

    @Column()
    at_description: string;

    @Column()
    area: number;

    @Column({ type: 'float', nullable: true })
    price: number;

    @Column()
    currency: string;

    @Column()
    status: string;

    @Column({ default: false })
    auto_renew: boolean

    @Column({ default: false })
    is_featured: boolean;

    @Column({ nullable: true })
    at_permit_number: string;

    @Column({ nullable: true })
    address_id: number

    @Column({ nullable: true })
    location_id: number;

    @Column({ nullable: true })
    city_id: number;

    @Column({ nullable: true })
    address: string;

    @Column({ nullable: true })
    additional_address: string;

    @Column({ nullable: true })
    at_unit_number: number;

    @Column({ nullable: true })
    at_other_facilities: string;

    @Column({ type: 'jsonb', nullable: true })
    at_documents: DocumentDto[];

    @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;

    @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
    updated_at: Date;

    @ManyToOne(() => Options, options => options.listingPropertyType, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'property_type' })
    propertyType: Options;

    @ManyToOne(() => Options, options => options.listingOccupancyStatus, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'occupancy_status' })
    occupancyStatus: Options;

    @ManyToOne(() => CategoryPath, categoryPath => categoryPath.listing, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'category_path_id' })
    categoryPath: CategoryPath;

    @Column({ nullable: true })
    purpose: string;

    @Column({ nullable: true })
    property_status: string;

    @Column({ nullable: true })
    category: string;

    @Column({ nullable: true })
    sub_category: string;

    @OneToOne(() => ListingRentalDetails, rentalDetails => rentalDetails.listing, { eager: true, onDelete: 'CASCADE' })
    rentalDetails: ListingRentalDetails;

    @OneToOne(() => ListingBuyDetails, buyDetails => buyDetails.listing, { eager: true, onDelete: 'CASCADE' })
    buyDetails: ListingBuyDetails;

    @OneToOne(() => ListingOffPlanDetails, offPlanDetails => offPlanDetails.listing, { eager: true, onDelete: 'CASCADE' })
    offPlanDetails: ListingOffPlanDetails;

    @OneToOne(() => ListingNearByPlaces, nearByPlaces => nearByPlaces.listing, { eager: true, onDelete: 'CASCADE' })
    nearByPlaces: ListingNearByPlaces;

    @OneToOne(() => ListingBuildingDetails, buildingDetails => buildingDetails.listing, { eager: true, onDelete: 'CASCADE' })
    buildingDetails: ListingBuildingDetails;

    @OneToOne(() => ListingRejectDetails, rejectDetails => rejectDetails.listing, { eager: true, onDelete: 'CASCADE' })
    rejectDetails: ListingRejectDetails;

    @OneToOne(() => ListingDatesDetails, dateDetails => dateDetails.listing, { eager: true, onDelete: 'CASCADE' })
    dateDetails: ListingDatesDetails;

    @OneToOne(() => ListingFeatures, listingFeatures => listingFeatures.listing, { eager: true, onDelete: 'CASCADE' })
    listingFeatures: ListingFeatures;

    @OneToMany(() => ListingMedia, listingMedia => listingMedia.listing, { eager: true, onDelete: 'CASCADE' })
    listingMedia: ListingMedia;

    @OneToMany(() => ListingLog, listingLog => listingLog.listing, { eager: true, onDelete: 'CASCADE' })
    listingLog: ListingLog;

    @Column({ default: true })
    is_b2c: boolean;
}
