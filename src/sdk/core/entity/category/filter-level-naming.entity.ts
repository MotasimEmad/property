import { Entity, Column, PrimaryColumn, OneToMany } from "typeorm";
import { MigrationStatus } from "../../enum/common.enum";
import { FilterCategory } from "./filter-category.entity";

@Entity("filter_level_naming")
export class FilterLevelNaming {
    @PrimaryColumn()
    category_level_string: string;

    @Column({ type: "text", unique: true,nullable:true })
    level_name: string;

    @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
    migration_status: MigrationStatus;

    @OneToMany(() => FilterCategory, (filterCategory) => filterCategory.filterLevelNaming)
    filter_categories: FilterCategory[];
}