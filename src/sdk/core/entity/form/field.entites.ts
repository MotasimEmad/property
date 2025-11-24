import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
  JoinColumn,
  ManyToOne,
} from "typeorm";
import { Attribute } from "./attribute.entity";
import { FieldCheck } from "./field-check.entity";
import { FieldOptionMap } from "./field-option-map.entities";
import { Container } from "./container.entity";
import { OptionCheck } from "./option-check.entity";
import {FieldsMigration} from "../migration/fields-migration.entity";
import {FieldType, MigrationStatus} from "../../enum/common.enum";

@Entity("fields")
export class Field {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int", nullable: false })
  attribute_id: number;

  @Column({ type: "int", nullable: false })
  container_id: number;

  @Column({ type: "int", nullable: true })
  position: number;

  @Column({ type: 'bool', default: false })
  is_inner: boolean;

  @Column({ type: "int", nullable: false, default: 1 })
  array_count: number;

  @Column({ type: "int", nullable: false, default: 1 })
  field_level: number;

  @ManyToOne(() => Container, (container) => container.fields, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "container_id", referencedColumnName: "id" })
  container: Container;

  @ManyToOne(() => Attribute, (attribute) => attribute.fields, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "attribute_id", referencedColumnName: "id" })
  attributes: Attribute;

  @Column({ type: 'enum', enum: FieldType, default: FieldType.BOTH })
  field_type: FieldType;

  @OneToOne(() => FieldCheck, (fieldCheck) => fieldCheck.field, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  fieldCheck: FieldCheck;

  @OneToMany(() => FieldCheck, (fieldCheck) => fieldCheck.mapField, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  mapFieldCheck: FieldCheck[];

  @OneToOne(() => FieldOptionMap, (fieldOptionMap) => fieldOptionMap.field, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  fieldOptionMap: FieldOptionMap;

  @OneToMany(() => OptionCheck, (optionCheck) => optionCheck.fields, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  optionChecks: OptionCheck[];

  @OneToMany(() => FieldsMigration, fieldsMigration => fieldsMigration.field)
  fieldsMigration: FieldsMigration;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}
