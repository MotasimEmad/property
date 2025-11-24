import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Index,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { CategoryPath } from "../category/category-path.entity";
import { Field } from "./field.entites";
import { FieldCheck } from "./field-check.entity";
import { FieldOptionMap } from "./field-option-map.entities";
import { OptionCheck } from "./option-check.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("container")
export class Container {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text", nullable: false, unique: true })
  name: string;

  @Column({ type: "text", nullable: false })
  label: string;

  @Column({ type: "text", nullable: true })
  header_title: string;

  @Column({ type: "int", nullable: false })
  category_path_id: number;

  @Column({ type: "int", nullable: false, default: 1 })
  position: number;

  @Column({ type: "ltree", nullable: false, unique: true })
  @Index()
  path_container: string;

  @ManyToOne(() => CategoryPath, (category) => category.containers, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "category_path_id", referencedColumnName: "id" })
  categoryPath: CategoryPath;

  @OneToMany(() => Field, (field) => field.container, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  fields: Field[];

  @OneToMany(() => FieldCheck, (fieldcheck) => fieldcheck.container, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  fieldchecks: FieldCheck[];

  @OneToMany(
    () => FieldOptionMap,
    (fieldOptionMap) => fieldOptionMap.container,
    { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" },
  )
  fieldOptionMaps: FieldOptionMap[];

  @OneToMany(() => OptionCheck, (optionCheck) => optionCheck.container, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  optionChecks: OptionCheck[];

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}
