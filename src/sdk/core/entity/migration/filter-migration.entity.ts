import { Entity, Column, OneToOne, JoinColumn, PrimaryColumn } from "typeorm";
import { VersionControl } from "./version-control.entity";
import { Filter } from "../filters/filter.entity";

@Entity("filter_migration")
export class FilterMigration {
  @PrimaryColumn({ type: "integer", nullable: false })
  filter_id: number;

  @OneToOne(() => Filter)
  @JoinColumn({ name: "filter_id", referencedColumnName: "id" })
  filter: Filter;

  @Column({ type: "jsonb", nullable: false })
  mobile_config: object;

  @Column({ type: "jsonb", nullable: false })
  web_config: object;

  @Column({ type: "text", nullable: true, unique: true })
  query_param: string;

  @Column({ default: false })
  is_visible?: boolean;

  @Column({ type: "jsonb", nullable: false })
  options: object[];

  @Column({ type: "jsonb", nullable: false })
  properties: object;

  @Column({ type: "text", nullable: false })
  action: string;

  @JoinColumn({ name: "version_id", referencedColumnName: "id" })
  version_control: VersionControl;

  @Column({ type: "int", nullable: false })
  version_id: number;
}
