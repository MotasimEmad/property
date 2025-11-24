import {Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";
import {Options} from "../../../sdk/core/entity/filters/option.entity";

@Entity('listing_features')
export class ListingFeatures {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.listingFeatures, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column({ nullable: true })
    at_other_main_features: string;

    @Column({ nullable: true })
    at_property_business_center: boolean;

    @Column({ nullable: true })
    pet_policy: number;

    @Column({ nullable: true })
    at_other_rooms: string;

    @Column({ nullable: true })
    atm_facility: boolean;

    @Column({ nullable: true })
    at_land_area: number;

    @Column({ nullable: true })
    maids_rooms: boolean;

    @ManyToOne(() => Options, options => options.listingBedrooms, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'bedrooms' })
    bedrooms: Options;

    @ManyToOne(() => Options, options => options.listingBathrooms, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'bathrooms' })
    bathrooms: Options;

    @ManyToOne(() => Options, options => options.listingFurnishing, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'furnishing' })
    furnishing: Options;

    @Column('json', { nullable: true })
    amenities: any;
}
