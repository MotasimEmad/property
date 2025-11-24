import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "../../Common/entities/listing.entity";
import {UserReference} from "../../Common/entities/user-reference.entity";
import {ListingLeadsTypesEnum} from "../enums/listing.leads.types.enum";

@Entity('listing_leads')
export class ListingLeads {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    email: string;

    @Column()
    phone_number: string;

    @ManyToOne(() => Listing, listing => listing.listingLog, { onDelete: 'CASCADE' })
    listing: Listing;

    @ManyToOne(() => UserReference, userReference => userReference.listingLeads, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId', referencedColumnName: 'userId' })
    userReference: UserReference;

    @Column({ nullable: true })
    userParentId: string;

    @Column()
    message: string;

    @Column()
    details: string;

    @Column({type: "enum", enum: ListingLeadsTypesEnum})
    type: ListingLeadsTypesEnum;

    @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
    created_at: string;
}