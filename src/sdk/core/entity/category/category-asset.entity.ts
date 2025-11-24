import { Entity, PrimaryColumn, Column, JoinColumn, OneToOne } from "typeorm";
import { Category } from "./category.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity("category_asset")
export class CategoryAsset {
  @PrimaryColumn({ type: "int", nullable: false })
  category_id: number;

  @Column({ type: "text", nullable: false })
  image: string;

  @OneToOne(() => Category, (category) => category.categoryAsset, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "category_id", referencedColumnName: "id" })
  category: Category;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}
