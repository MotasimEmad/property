import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, OneToOne } from "typeorm";
import { Category } from "./category.entity";
import { FilterCategoryPath } from "./filter-category-path.entity";
import { MigrationStatus } from '../../enum/common.enum';
import { FilterLevelNaming } from "./filter-level-naming.entity";

@Entity("filter_category")
export class FilterCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text", nullable: false })
  name: string;

  @Column({ type: "text", nullable: false, default: "Need To Update " })
  label: string;

  @Column({ type: "int", nullable: false })
  category_id: number;

  @Column({ type: "int", nullable: false })
  level: number;

  @Column({ type: "int", nullable: false, default: 0 })
  position: number;

  @Column({ type: "text", nullable: false })
  category_level_string: string;

  @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;

  @ManyToOne(() => Category, (category) => category.filterCategories, { onDelete: "CASCADE", onUpdate: "CASCADE", })
  @JoinColumn({ name: "category_id", referencedColumnName: "id" })
  category: Category;

  @ManyToOne(() => FilterLevelNaming, { cascade: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_level_string', referencedColumnName: 'category_level_string' })
  filterLevelNaming: FilterLevelNaming;

  @OneToMany(() => FilterCategoryPath, (filterCategoryPath) => filterCategoryPath.filterCategory, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE", })
  filterCategoryPaths: FilterCategoryPath[];

}
