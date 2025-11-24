import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
} from "typeorm";
import { Field } from "./field.entites";
import {AttributesMigration} from "../migration/attributes-migration.entity";
import {LicensedAttribute} from "../license/licensed-attribute.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("attributes")
export class Attribute {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text", unique: true })
  name: string;

  @Column({ type: "text", nullable: false })
  label: string;

  @Column({ type: "text", nullable: false })
  type: string;

  @Column({ type: "jsonb", nullable: false })
  properties: object;

  @OneToMany(() => Field, (field) => field.attributes, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  fields: Field[];

  @OneToMany(() => AttributesMigration, attributesMigration => attributesMigration.attribute)
  attributesMigration: AttributesMigration;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;

  @OneToMany(() => LicensedAttribute, licensedAttribute => licensedAttribute.attribute, { onDelete: 'CASCADE' })
  licensedAttribute: LicensedAttribute;
}
