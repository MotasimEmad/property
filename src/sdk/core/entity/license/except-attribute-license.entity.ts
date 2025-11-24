import {Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn} from 'typeorm';
import {UserReference} from "../../../../product/Common/entities/user-reference.entity";
import {LicensedAttribute} from "./licensed-attribute.entity";

@Entity('except_attribute_license')
export class ExceptAttributeLicense {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => UserReference, userReference => userReference.exceptAttributeLicense, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    userReference: UserReference;

    @ManyToOne(() => LicensedAttribute, licensedAttribute => licensedAttribute.exceptAttributeLicense, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'licensed_attribute_id' })
    licensedAttribute: LicensedAttribute;
}