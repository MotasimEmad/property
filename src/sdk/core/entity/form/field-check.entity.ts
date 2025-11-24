import {
  Entity,
  Column,
  OneToOne,
  PrimaryColumn,
  JoinColumn,
  ManyToOne,
} from "typeorm";
import { Field } from "./field.entites";
import { Container } from "./container.entity";
import { MigrationStatus, RelatedType } from "../../enum/common.enum";

@Entity("field_check")
export class FieldCheck {
  @PrimaryColumn()
  field_id: number;

  @Column({ type: "int", nullable: false })
  map_field_id: number;

  @Column({ type: "int", nullable: false })
  container_id: number;

  @Column({ type: "enum", enum: RelatedType, default: RelatedType.PARENT })
  related_type: RelatedType;

  @OneToOne(() => Field, (field) => field.fieldCheck, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "field_id", referencedColumnName: "id" })
  field: Field;

  @ManyToOne(() => Field, (field) => field.mapFieldCheck, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "map_field_id", referencedColumnName: "id" })
  mapField: Field;

  @ManyToOne(() => Container, (container) => container.fieldchecks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "container_id", referencedColumnName: "id" })
  container: Container;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}
