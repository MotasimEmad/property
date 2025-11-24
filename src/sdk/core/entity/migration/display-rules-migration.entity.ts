import {
  Entity,
  Column,
  ManyToOne, JoinColumn, PrimaryColumn,
} from "typeorm";
import {VersionControl} from "./version-control.entity";
import {CategoryPath} from "../category/category-path.entity";

@Entity("filter_display_migration")
export class DisplayRulesMigration {
  @PrimaryColumn()
  category_path_id: number;

  @Column({ type: "jsonb", default: () => "'{}'" })
  filter_data: any;

  @Column({ default: 'insert' })
  action: string;

  @JoinColumn({ name: "version_id", referencedColumnName: "id" })
  versionControl: VersionControl;

  @Column({ type: "int", nullable: false })
  version_id: number;
}



