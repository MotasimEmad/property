import {
  Entity,
  Column,
  OneToMany,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { Options } from "./option.entity";
import { FilterDisplayRule } from "./filter-display-rule.entity";
import { FieldOptionMap } from "../form/field-option-map.entities";
import { Category } from "../category/category.entity";
import { FilterMap } from "./filter.map";
import { MigrationStatus } from "../../enum/common.enum";
import { MainLevelNaming } from "../category/main-level-naming.entity";
import { FocusType } from "../../enum/filter-type.enum";
import { FilterLevelNaming } from "../category/filter-level-naming.entity";
@Entity("filter")
export class Filter {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: "jsonb", nullable: false })
  label: object;
  @Column({ type: "text", nullable: false, default: FocusType.COMMON })
  focus_type: string;
  @Column({ type: "jsonb", nullable: true })
  show_type: object;
  @Column({ type: "text", nullable: true, unique: true })
  query_param: string;
  @Column({ type: "jsonb", nullable: false })
  as_query: object;
  @Column({ type: "jsonb", nullable: false })
  properties: object;
  @Column({ type: "int", nullable: true })
  level?: number;
  @Column({ type: "bool", default: true })
  is_visible?: boolean;
  @Column({
    type: "enum",
    enum: MigrationStatus,
    default: MigrationStatus.NOT_MIGRATED,
  })
  migration_status: MigrationStatus;
  @OneToMany(() => Options, (option) => option.filter, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  options: Options[];
  @OneToMany(
    () => FilterDisplayRule,
    (filterDisplayRule) => filterDisplayRule.filter,
    { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" },
  )
  filterDisplayRules: FilterDisplayRule[];
  @OneToMany(() => FilterMap, (filterMap) => filterMap.mappedFilter, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  mappedFilterMaps: FilterMap[];
  @OneToMany(() => FilterMap, (filterMap) => filterMap.filter, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  filterMaps: FilterMap[];
  @OneToMany(() => FieldOptionMap, (fieldOptionMap) => fieldOptionMap.filter, {
    cascade: true,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  fieldOptionMaps: FieldOptionMap[];
  @OneToOne(() => Category, (category) => category.filter, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "category_id", referencedColumnName: "id" })
  category: Category;

  @OneToOne(() => MainLevelNaming)
  @JoinColumn({ name: 'level', referencedColumnName: 'level' })
  mainLevelNaming: MainLevelNaming;

  @OneToOne(() => FilterLevelNaming)
  @JoinColumn({ name: 'category_level_string', referencedColumnName: 'category_level_string' })
  filterLevelNaming: FilterLevelNaming;
}