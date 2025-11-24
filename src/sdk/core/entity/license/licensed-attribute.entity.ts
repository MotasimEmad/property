import {Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany} from 'typeorm';
import {Attribute} from "../form/attribute.entity";
import {ExceptAttributeLicense} from "./except-attribute-license.entity";

@Entity('licensed_attribute')
export class LicensedAttribute {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    label: string;

    @ManyToOne(() => Attribute, attribute => attribute.licensedAttribute, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'attribute_id' })
    attribute: Attribute;

    @OneToMany(() => ExceptAttributeLicense, exceptAttributeLicense => exceptAttributeLicense.licensedAttribute, { onDelete: 'CASCADE' })
    exceptAttributeLicense: ExceptAttributeLicense;
}