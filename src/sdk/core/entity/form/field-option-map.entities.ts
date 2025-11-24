import {
  Entity,
  PrimaryColumn,
  Column,
  OneToOne,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { Field } from "./field.entites";
import { Container } from "./container.entity";
import { Filter } from "../filters/filter.entity";
import { OptionCheck } from "./option-check.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("field_option_map")
export class FieldOptionMap {
  @PrimaryColumn()
  field_id: number;

  @Column({ type: "int", nullable: false })
  container_id: number;

  @Column({ type: "int", nullable: false })
  filter_id: number;

  @OneToOne(() => Field, (field) => field.fieldOptionMap, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "field_id", referencedColumnName: "id" })
  field: Field;

  @OneToMany(() => OptionCheck, (optionCheck) => optionCheck.fieldOptionMap, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  optionChecks: OptionCheck[];

  @ManyToOne(() => Container, (container) => container.fields, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "container_id", referencedColumnName: "id" })
  container: Container;

  @ManyToOne(() => Filter, (filter) => filter.fieldOptionMaps, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "filter_id", referencedColumnName: "id" })
  filter: Filter;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}
