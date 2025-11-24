import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { DocumentMap } from "./document-map.entity";
import { MigrationStatus } from "../../enum/common.enum";

@Entity('required_documents')
export class RequiredDocument {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
    name: string;

    @Column({ type: 'varchar', length: 255, nullable: false })
    label: string;

    @OneToMany(() => DocumentMap, (documentMap) => documentMap.requiredDocument)
    documentMaps: DocumentMap[];

    @Column({ type: "enum", enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
    migration_status: MigrationStatus;
}