import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from "typeorm";
import { FilterCategory } from "./filter-category.entity";
import { MigrationStatus } from '../../enum/common.enum';

@Entity("filter_category_path")
export class FilterCategoryPath {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int", nullable: false })
  filter_category_id: number;

  @Column({ type: "ltree", nullable: false })
  path: string;

  @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED, })
  migration_status: MigrationStatus;

  @ManyToOne(
    () => FilterCategory,
    (filterCategory) => filterCategory.filterCategoryPaths,
    {
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
  )
  @JoinColumn({ name: "filter_category_id", referencedColumnName: "id" })
  filterCategory: FilterCategory;

}
