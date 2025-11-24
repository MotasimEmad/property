import {
  Entity,
  Column,
  ManyToOne, JoinColumn, PrimaryColumn,
} from "typeorm";
import {VersionControl} from "./version-control.entity";
import {CategoryPath} from "../category/category-path.entity";

@Entity("form_migration")
export class FormMigration {
  @PrimaryColumn()
  category_path_id: number;

  @Column({ type: "jsonb", nullable: false })
  data: object;

  @Column({ default: 'insert' })
  action: string;

  @JoinColumn({ name: "version_id", referencedColumnName: "id" })
  versionControl: VersionControl;

  @Column({ type: "int", nullable: false })
  version_id: number;
}
