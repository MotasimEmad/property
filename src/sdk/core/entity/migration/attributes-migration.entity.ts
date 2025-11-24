import {
  Entity,
  Column,
  ManyToOne, JoinColumn, PrimaryColumn,
} from "typeorm";
import {VersionControl} from "./version-control.entity";
import {Attribute} from "../form/attribute.entity";

@Entity("attribute_migration")
export class AttributesMigration {
  @PrimaryColumn()
  attribute_id: number;

  @Column({ nullable: true })
  label: string;

  @Column({ nullable: true })
  type: string;

  @Column({ type: "jsonb", default: () => "'{}'" })
  properties: object;

  @Column({ default: 'insert' })
  action: string;

  @JoinColumn({ name: "version_id", referencedColumnName: "id" })
  versionControl: VersionControl;

  @Column({ type: "int", nullable: true })
  version_id: number;

  @ManyToOne(() => Attribute, attribute => attribute.attributesMigration, { eager: false })
  @JoinColumn({ name: 'attribute_id' })
  attribute: Attribute;
}
