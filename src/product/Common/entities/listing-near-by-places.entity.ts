import {Column, Entity, ManyToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";

@Entity('listing_near_by_places')
export class ListingNearByPlaces {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Listing, listing => listing.nearByPlaces, { onDelete: 'CASCADE' })
    listing: Listing;

    @Column({ nullable: true })
    at_nearby_school: string;

    @Column({ nullable: true })
    at_nearby_hospital: string;

    @Column({ nullable: true })
    at_nearby_shopping_mall: string;

    @Column({ nullable: true })
    at_distance_from_airport: number;

    @Column({ nullable: true })
    at_nearby_public_transport: string;

    @Column({ nullable: true })
    at_other_nearby_places: string;
}
