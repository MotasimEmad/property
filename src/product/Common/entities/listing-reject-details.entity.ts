import {Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";

@Entity('listing_reject_details')
export class ListingRejectDetails {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.rejectDetails, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column()
    rejected_type: string;

    @Column()
    rejected_comment: string;
}
