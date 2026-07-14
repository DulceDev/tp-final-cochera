import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

export enum VehicleType {
    CAR = "CAR",
    MOTORCYCLE = "MOTORCYCLE",
    PICKUP = "PICKUP",
}

export enum VehicleStatus {
    ACTIVE = "ACTIVE",
    BLOCKED = "BLOCKED",
}

@Entity("vehicles")
export class Vehicle {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", unique: true })
    licensePlate!: string;

    @Column({ type: "varchar"})
    ownerName!: string;

    @Column({
        type: "enum",
        enum: VehicleType,
    })
    type!: VehicleType;

    @Column({
        type: "enum",
        enum: VehicleStatus,
        default: VehicleStatus.ACTIVE,
    })
    status!: VehicleStatus;
}