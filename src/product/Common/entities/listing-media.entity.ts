import {Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";

@Entity('listing_media')
export class ListingMedia {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    original_url: string;

    @Column()
    thumbnail_url: string;

    @Column()
    processed_url: string;

    @Column()
    position: number;

    @ManyToOne(() => Listing, listing => listing.listingMedia, { onDelete: 'CASCADE' })
    listing: Listing;
}
