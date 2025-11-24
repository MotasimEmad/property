import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Field } from './field.entites';
import { MigrationStatus } from '../../enum/common.enum';
import { Container } from './container.entity';

@Entity('field_group_map')
export class FieldGroupMap {
  @PrimaryColumn()
  field_id: number;

  @PrimaryColumn()
  map_field_id: number;

  @Column({ type: 'int', nullable: true })
  container_id: number;

  @Column({ type: 'enum', enum: MigrationStatus, default: MigrationStatus.NOT_MIGRATED })
  migration_status: MigrationStatus;

  @ManyToOne(() => Field, (field) => field.fieldCheck, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'field_id', referencedColumnName: 'id' })
  field: Field;

  @ManyToOne(() => Field, (field) => field.mapFieldCheck, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'map_field_id', referencedColumnName: 'id' })
  mapField: Field;

  @ManyToOne(() => Container, (container) => container.fields, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'container_id', referencedColumnName: 'id' })
  container: Container;
}
