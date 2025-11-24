import { Entity, Column, JoinColumn, PrimaryColumn } from 'typeorm';
import { VersionControl } from './version-control.entity';
import { Field } from '../form/field.entites';
import { FieldType } from '../../enum/common.enum';

@Entity('field_migration')
export class FieldsMigration {

  @PrimaryColumn({ type: 'integer', nullable: false })
  field_id: number;

  @JoinColumn({ name: 'field_id', referencedColumnName: 'id' })
  field: Field;

  @Column({ type: 'int', nullable: false })
  attribute_id: number;

  @Column({ type: 'int', nullable: false })
  container_id: number;

  @Column({ type: 'int', nullable: false })
  position: number;

  @Column({ type: 'bool', default: false })
  is_inner: boolean;

  @Column({ type: 'text', nullable: false })
  field_name: string;

  @Column({ type: 'enum', enum: FieldType, default: FieldType.BOTH })
  field_type: FieldType;

  @Column({ type: 'jsonb', nullable: false })
  properties: object[];

  @Column({ type: 'text', nullable: false })
  action: string;

  @JoinColumn({ name: 'version_id', referencedColumnName: 'id' })
  version_control: VersionControl;

  @Column({ type: 'int', nullable: false })
  version_id: number;
}