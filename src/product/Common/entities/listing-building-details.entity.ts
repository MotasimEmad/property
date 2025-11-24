import {Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";

@Entity('listing_building_details')
export class ListingBuildingDetails {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.buildingDetails, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column({ nullable: true })
    at_completion_year: number;

    @Column({ nullable: true })
    at_flooring: string;

    @Column({ nullable: true })
    at_elevators_in_building: number;

    @Column({ nullable: true })
    at_total_floors: number;

    @Column({ nullable: true })
    at_view: string;

    @Column({ nullable: true })
    at_floor: string;

    @Column('float', { nullable: true })
    at_parking_spaces: number;

    @Column({ nullable: true })
    service_elevator: boolean;

    @Column({ nullable: true })
    prayer_room: boolean;

    @Column({ nullable: true })
    reception_waiting_room: boolean;
}
