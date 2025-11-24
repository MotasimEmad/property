import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";
import { UserCategoryLicense } from "../../../sdk/core/entity/license/user-category-license.entity";
import { ExceptAttributeLicense } from "../../../sdk/core/entity/license/except-attribute-license.entity";
import { ListingLog } from "../../B2B/entities/listing-log.entity";
import { ListingLeads } from "../../B2B/entities/listing-leads.entity";

@Entity('user_reference')
export class UserReference {
    @PrimaryColumn()
    userId: string;

    @Column()
    firstName: string;

    @Column()
    lastName: string;

    @Column()
    email: string;

    @Column({ nullable: true })
    profile_picture: string;

    @Column({ nullable: true })
    role: string;

    @Column({ nullable: true })
    type: string;

    @Column({ default: false })
    isTransition: boolean;

    @OneToMany(() => UserCategoryLicense, userCategoryLicense => userCategoryLicense.userReference, { onDelete: 'CASCADE' })
    userCategoryLicense: UserCategoryLicense;

    @OneToMany(() => ExceptAttributeLicense, exceptAttributeLicense => exceptAttributeLicense.userReference, { onDelete: 'CASCADE' })
    exceptAttributeLicense: ExceptAttributeLicense;

    @OneToMany(() => ListingLeads, listingLog => listingLog.userReference, { eager: true, onDelete: 'CASCADE' })
    listingLeads: ListingLeads;
}
