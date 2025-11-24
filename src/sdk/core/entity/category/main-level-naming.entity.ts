import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";
import { Category } from "./category.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("main_level_naming")
export class MainLevelNaming {
    @PrimaryColumn({ type: "int" })
    level: number;

    @Column({ type: "text" })
    level_name: string;

    @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
    migration_status: MigrationStatus;

    @OneToMany(() => Category, (Category) => Category.mainLevelNaming, { cascade: true, onDelete: "CASCADE", onUpdate: "CASCADE" })
    categories: Category[];
}