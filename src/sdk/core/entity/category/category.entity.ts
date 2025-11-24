import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, ManyToOne, JoinColumn } from "typeorm";
import { CategoryAsset } from "./category-asset.entity";
import { CategoryPath } from "./category-path.entity";
import { Filter } from "../filters/filter.entity";
import { MainLevelNaming } from "./main-level-naming.entity";
import { MigrationStatus } from "../../enum/common.enum";
import { FilterCategory } from "./filter-category.entity";
import { DocumentMap } from "./document-map.entity";

@Entity("category")
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text", nullable: false, unique: true })
  name: string;

  @Column({ type: "text", nullable: false, default: "Need to Update" })
  label: string;

  @Column({ type: "int", nullable: false })
  level: number;

  @Column({ type: "int", nullable: false, default: 0 })
  position: number;

  @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;

  @OneToMany(() => CategoryPath, (categorypath) => categorypath.category, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" })
  categorypaths: CategoryPath[];

  @ManyToOne(() => MainLevelNaming, (levelNaming) => levelNaming.categories, { onDelete: "CASCADE", onUpdate: "CASCADE" })
  @JoinColumn({ name: "level", referencedColumnName: "level" })
  mainLevelNaming: MainLevelNaming;

  @OneToOne(() => CategoryAsset, (categoryAsset) => categoryAsset.category, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" })
  categoryAsset: CategoryAsset;

  @OneToOne(() => Filter, (filter) => filter.category, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" })
  filter: Filter;

  @OneToMany(() => FilterCategory, (filterCategory) => filterCategory.category, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE", },)
  filterCategories: FilterCategory[];

  @OneToMany(() => DocumentMap, (documentMap) => documentMap.category, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" })
  documentMaps: DocumentMap[];
}