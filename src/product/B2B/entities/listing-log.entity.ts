import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Listing } from "../../Common/entities/listing.entity";
import { ListingLogsStatusEnum } from "../enums/listing.logs.status.enum";

@Entity('listing_logs')
export class ListingLog {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: false })
    listing_id: number;

    @Column({ type: "enum", enum: ListingLogsStatusEnum, default: ListingLogsStatusEnum.CREATElOG })
    action: ListingLogsStatusEnum;

    @Column({ type: 'text', nullable: false })
    description: string;

    @ManyToOne(() => Listing, listing => listing.listingLog, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
    created_at: Date;
}