import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Filter } from "./filter.entity";
import { Options } from "./option.entity";
@Entity("filter_map")
export class FilterMap {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: "int", nullable: false })
  filter_id: number;
  @ManyToOne(() => Filter, (filter) => filter.filterMaps, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "filter_id", referencedColumnName: "id" })
  filter: Filter;
  @Column({ type: "int", nullable: false })
  map_filter_id: number;
  @ManyToOne(() => Filter, (filter) => filter.mappedFilterMaps, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "map_filter_id", referencedColumnName: "id" })
  mappedFilter: Filter;
  @Column({ type: "int", nullable: true })
  option_id: number;
  @ManyToOne(() => Options, (options) => options.filterMap, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "option_id", referencedColumnName: "id" })
  options: Options;
}