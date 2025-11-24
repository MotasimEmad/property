import {
    Entity,
    Column,
    OneToMany,
    JoinColumn,
    PrimaryGeneratedColumn,
    ManyToOne, OneToOne,
} from 'typeorm';
import { Filter } from './filter.entity';
import { OptionCheck } from '../form/option-check.entity';
import {Listing} from "../../../../product/Common/entities/listing.entity";
import {ListingBuyDetails} from "../../../../product/Common/entities/listing-buy-details.entity";
import {ListingFeatures} from "../../../../product/Common/entities/listing-features.entity";
import {ListingOffPlanDetails} from "../../../../product/Common/entities/listing-off-plan-details.entity";
import {ListingRentalDetails} from "../../../../product/Common/entities/listing-rental-details.entity";
import {FilterMap} from "./filter.map";
import {OptionIcon} from "./option-icon.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity('options')
export class Options {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int', nullable: false })
    filter_id: number;

    @Column({ type: 'text', nullable: false })
    value: string;

    @ManyToOne(() => Filter, (filter) => filter.options, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    })
    @JoinColumn({ name: 'filter_id', referencedColumnName: 'id' })
    filter: Filter;

    @OneToMany(() => OptionCheck, (optionCheck) => optionCheck.option, {
        cascade: true,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    })
    optionChecks: OptionCheck[];

    @OneToMany(() => Listing, listing => listing.propertyType, { onDelete: 'CASCADE' })
    listingPropertyType: Listing;

    @OneToMany(() => Listing, listing => listing.occupancyStatus, { onDelete: 'CASCADE' })
    listingOccupancyStatus: Listing;

    @OneToMany(() => ListingBuyDetails, listingBuyDetails => listingBuyDetails.financingAvailable, { onDelete: 'CASCADE' })
    listingFinancingAvailable: ListingBuyDetails;

    @OneToMany(() => ListingFeatures, listingFeatures => listingFeatures.bedrooms, { onDelete: 'CASCADE' })
    listingBedrooms: ListingFeatures;

    @OneToMany(() => ListingFeatures, listingFeatures => listingFeatures.bathrooms, { onDelete: 'CASCADE' })
    listingBathrooms: ListingFeatures;

    @OneToMany(() => ListingFeatures, listingFeatures => listingFeatures.furnishing, { onDelete: 'CASCADE' })
    listingFurnishing: ListingFeatures;

    @OneToMany(() => ListingOffPlanDetails, listingOffPlanDetails => listingOffPlanDetails.saleType, { onDelete: 'CASCADE' })
    listingSaleType: ListingOffPlanDetails;

    @OneToMany(() => ListingOffPlanDetails, listingOffPlanDetails => listingOffPlanDetails.handover, { onDelete: 'CASCADE' })
    listingHandover: ListingOffPlanDetails;

    @OneToMany(() => ListingOffPlanDetails, listingOffPlanDetails => listingOffPlanDetails.preHandoverPayment, { onDelete: 'CASCADE' })
    listingPreHandoverPayment: ListingOffPlanDetails;

    @OneToMany(() => ListingOffPlanDetails, listingOffPlanDetails => listingOffPlanDetails.projectCompletion, { onDelete: 'CASCADE' })
    listingProjectCompletion: ListingOffPlanDetails;

    @OneToMany(() => ListingOffPlanDetails, listingOffPlanDetails => listingOffPlanDetails.projectStatus, { onDelete: 'CASCADE' })
    listingProjectStatus: ListingOffPlanDetails;

    @OneToMany(() => ListingRentalDetails, listingRentalDetails => listingRentalDetails.rentFrequency, { onDelete: 'CASCADE' })
    listingRentFrequency: ListingRentalDetails;

    @OneToMany(() => ListingRentalDetails, listingRentalDetails => listingRentalDetails.paidBy, { onDelete: 'CASCADE' })
    listingPaidBy: ListingRentalDetails;

    @OneToMany(() => ListingRentalDetails, listingRentalDetails => listingRentalDetails.rentIsPaid, { onDelete: 'CASCADE' })
    listingRentIsPaid: ListingRentalDetails;

    @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
    migration_status: MigrationStatus;

    @OneToMany(() => FilterMap, (filterMap) => filterMap.options, {
        cascade: true,
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    })
    filterMap: FilterMap[];

    @OneToOne(() => OptionIcon, (optionIcon) => optionIcon.optionIcon, {
        cascade: true,
        eager: true,
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    })
    optionIcon: OptionIcon;
}