import { Entity, Column, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { VersionControl } from "./version-control.entity";

@Entity("category_migration")
export class CategoryMigration {

  @PrimaryGeneratedColumn()
  category_migration_id: number;

  @Column({ type: "integer", nullable: true })
  category_path_id: number;

  @Column({ type: "integer", nullable: false })
  position: number;

  @Column({ type: "integer", nullable: false })
  level: number;

  @Column({ type: "text", nullable: false })
  path: string;

  @Column({ type: "text", nullable: false })
  label: string;

  @Column({ type: "text", nullable: false })
  slug: string;

  @Column({ type: "integer", nullable: true })
  parent_id: number;

  @Column({ type: "text", nullable: true })
  icon: string;

  @Column({ type: "jsonb", nullable: true })
  selected_options: any;

  @Column({ type: "boolean", default: false })
  has_filter: boolean;

  @Column({ type: "boolean", default: false })
  is_root: boolean;

  @Column({ type: "boolean", default: false })
  is_end: boolean;

  @Column({ type: "text", nullable: false })
  action: string;

  @JoinColumn({ name: "version_id", referencedColumnName: "id" })
  version_control: VersionControl;

  @Column({ type: "int", nullable: false })
  version_id: number;
}
