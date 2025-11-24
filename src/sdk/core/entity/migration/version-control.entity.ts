import {
  Entity,
  PrimaryGeneratedColumn,
  Column, OneToMany
} from "typeorm";
import {CategoryMigration} from "./category-migration.entity";
import {FieldsMigration} from "./fields-migration.entity";

@Entity("version_control")
export class VersionControl {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  version_name: string;

  @Column({ nullable: false })
  note: string;

  @OneToMany(() => FieldsMigration, fieldsMigration => fieldsMigration.version_control)
  fieldsMigration: FieldsMigration;
}
