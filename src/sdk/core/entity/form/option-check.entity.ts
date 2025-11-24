import { Entity, Column, PrimaryColumn, JoinColumn, ManyToOne } from "typeorm";
import { Field } from "./field.entites";
import { Container } from "./container.entity";
import { Options } from "../filters/option.entity";
import { FieldOptionMap } from "./field-option-map.entities";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("option_check")
export class OptionCheck {
  @PrimaryColumn()
  field_id: number;

  @Column({ type: "int", nullable: false })
  check_field_id: number;

  @Column({ type: "int", nullable: false })
  option_id: number;

  @Column({ type: "int", nullable: false })
  container_id: number;

  @ManyToOne(() => Field, (field) => field.optionChecks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "field_id", referencedColumnName: "id" })
  fields: Field;

  @ManyToOne(() => FieldOptionMap, (container) => container.optionChecks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "check_field_id", referencedColumnName: "field_id" })
  fieldOptionMap: FieldOptionMap;

  @ManyToOne(() => Container, (container) => container.optionChecks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "container_id", referencedColumnName: "id" })
  container: Container;

  @ManyToOne(() => Options, (options) => options.optionChecks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "option_id", referencedColumnName: "id" })
  option: Options;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}
