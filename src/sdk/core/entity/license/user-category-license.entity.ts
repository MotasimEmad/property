import {Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn} from 'typeorm';
import {CategoryPath} from "../category/category-path.entity";
import {UserReference} from "../../../../product/Common/entities/user-reference.entity";

@Entity('user_category_licenses')
export class UserCategoryLicense {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => UserReference, userReference => userReference.userCategoryLicense, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    userReference: UserReference;

    @ManyToOne(() => CategoryPath, categoryPath => categoryPath.userCategoryLicense, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'category_path_id' })
    categoryPath: CategoryPath;
}