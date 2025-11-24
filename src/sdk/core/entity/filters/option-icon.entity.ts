import { Entity, OneToOne, JoinColumn, PrimaryColumn, Column } from "typeorm";
import {Options} from "./option.entity";

@Entity("option_icon")
export class OptionIcon {
    @PrimaryColumn({ type: "int", nullable: false })
    option_id: number;

    @Column({ type: "text", nullable: false})
    icon: string;

    @OneToOne(() => Options, (option) => option.optionIcon, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    })
    @JoinColumn({ name: "option_id", referencedColumnName: "id" })
    optionIcon: Options;
}
