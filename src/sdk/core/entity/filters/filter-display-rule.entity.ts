import {
  Entity,
  Column,
  JoinColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
} from "typeorm";
import { CategoryPath } from "../category/category-path.entity";
import { Filter } from "./filter.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("filter_display_rule")
export class FilterDisplayRule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int", nullable: false })
  filter_id: number;

  @Column({ type: "int", nullable: false })
  position: number;

  @Column({ nullable: false, default: false })
  is_main: boolean;

  @Column({ type: "int", nullable: false })
  category_path_id: number;

  @Column({
    type: "enum",
    enum: MigrationStatus,
    default: MigrationStatus.NOT_MIGRATED,
  })
  migration_status: MigrationStatus;

  @ManyToOne(
      () => CategoryPath,
      (categoryPath) => categoryPath.filterDisplayRules,
      { onDelete: "CASCADE", onUpdate: "CASCADE" },
  )
  @JoinColumn({ name: "category_path_id", referencedColumnName: "id" })
  categoryPath: CategoryPath;

  @ManyToOne(() => Filter, (filter) => filter.filterDisplayRules, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "filter_id", referencedColumnName: "id" })
  filter: Filter;
}
