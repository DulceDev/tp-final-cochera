import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { VehicleType } from "./Vehicle";

@Entity("rates")
export class Rate {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        type: "enum",
        enum: VehicleType,
        unique: true,
    })
    vehicleType!: VehicleType;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    hourlyRate!: number;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    monthlyRate!: number;
}