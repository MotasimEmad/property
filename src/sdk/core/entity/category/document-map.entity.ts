import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Category } from "./category.entity";
import { RequiredDocument } from "./document.entity";
import { MigrationStatus } from "../../enum/common.enum";

@Entity('document_maps')
export class DocumentMap {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int', nullable: false })
    category_id: number;

    @Column({ type: 'int', nullable: false })
    document_id: number;

    @Column({ type: 'int', default: 1 })
    order: number;

    @Column({ type: 'bool', default: false })
    is_company: boolean;

    @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
    migration_status: MigrationStatus;

    @ManyToOne(() => RequiredDocument, (requiredDocument) => requiredDocument.documentMaps, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE"
    })
    @JoinColumn({ name: 'document_id', referencedColumnName: 'id' })
    requiredDocument: RequiredDocument;

    @ManyToOne(() => Category, (category) => category.documentMaps, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE"
    })
    @JoinColumn({ name: "category_id", referencedColumnName: "id" })
    category: Category;
}