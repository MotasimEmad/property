import {Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";
import {Options} from "../../../sdk/core/entity/filters/option.entity";

@Entity('listing_off_plan_details')
export class ListingOffPlanDetails {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Listing, listing => listing.offPlanDetails, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column({ type: 'date' })
    at_expected_completion_date: Date;

    @ManyToOne(() => Options, options => options.listingHandover, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'handover' })
    handover: Options;

    @ManyToOne(() => Options, options => options.listingPreHandoverPayment, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'pre_handover_payment' })
    preHandoverPayment: Options;

    @ManyToOne(() => Options, options => options.listingProjectCompletion, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'project_completion' })
    projectCompletion: Options;

    @ManyToOne(() => Options, options => options.listingProjectStatus, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'project_status' })
    projectStatus: Options;

    @ManyToOne(() => Options, options => options.listingSaleType, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'sale_type' })
    saleType: Options;

    @Column('float', { nullable: true })
    at_dld_waiver: number;

    @Column('float', { nullable: true })
    at_original_price: number;

    @Column('float', { nullable: true })
    at_amount_paid_so_far: number;
}
