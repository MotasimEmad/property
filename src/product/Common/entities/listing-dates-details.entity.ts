import {Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";

@Entity('listing_timestamps')
export class ListingDatesDetails {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.dateDetails, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column({ type: 'timestamp', nullable: true })
    expires_at: Date;

    @Column({ type: 'timestamp', nullable: true })
    posted_at: Date;
}
