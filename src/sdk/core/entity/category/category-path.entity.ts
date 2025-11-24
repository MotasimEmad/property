import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Category } from './category.entity';
import { Container } from '../form/container.entity';
import { FilterDisplayRule } from '../filters/filter-display-rule.entity';
import {Listing} from "../../../../product/Common/entities/listing.entity";
import {UserCategoryLicense} from "../license/user-category-license.entity";
import {MigrationStatus} from "../../enum/common.enum";

@Entity('category_path')
export class CategoryPath {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'ltree', nullable: false, unique: true })
  path: string;

  @Column({ type: 'int', nullable: false })
  category_id: number;

  @Column({ type: "bool", default: false })
  is_last: boolean;

  @ManyToOne(() => Category, (category) => category.categorypaths, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id' })
  category: Category;

  @Column({ type: "int", default: 0 })
  position: number;

  @OneToMany(() => Container, (container) => container.categoryPath, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  containers: Container[];

  @OneToMany(
      () => FilterDisplayRule,
      (filterDisplayRule) => filterDisplayRule.categoryPath,
      { cascade: true, onDelete: 'CASCADE', onUpdate: 'CASCADE' },
  )
  filterDisplayRules: FilterDisplayRule[];

  @OneToMany(() => Listing, listing => listing.categoryPath, { onDelete: 'CASCADE' })
  listing: Listing;

  @OneToMany(() => UserCategoryLicense, userCategoryLicense => userCategoryLicense.categoryPath, { onDelete: 'CASCADE' })
  userCategoryLicense: UserCategoryLicense;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;
}