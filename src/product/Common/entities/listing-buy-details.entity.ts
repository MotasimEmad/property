import {Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";
import {Options} from "../../../sdk/core/entity/filters/option.entity";

@Entity('listing_buy_details')
export class ListingBuyDetails {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.buyDetails, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @ManyToOne(() => Options, options => options.listingFinancingAvailable, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'financing_availability' })
    financingAvailable: Options;

    @Column({ nullable: true })
    at_financing_institute_names: string;
}
