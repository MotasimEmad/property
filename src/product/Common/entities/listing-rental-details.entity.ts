import {Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";
import {Options} from "../../../sdk/core/entity/filters/option.entity";

@Entity('listing_rental_details')
export class ListingRentalDetails {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.rentalDetails, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @ManyToOne(() => Options, options => options.listingRentFrequency, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'rent_frequency' })
    rentFrequency: Options;

    @Column({ nullable: true })
    at_min_contract_period: number;

    @Column({ nullable: true })
    at_vacating_notice_period: string;

    @Column({ nullable: true })
    at_maintenance_fee: number;

    @ManyToOne(() => Options, options => options.listingPaidBy, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'paid_by' })
    paidBy: Options;

    @ManyToOne(() => Options, options => options.listingRentIsPaid, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'rent_is_paid' })
    rentIsPaid: Options;
}
