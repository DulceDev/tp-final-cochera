import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

export enum ParkingSpotStatus {
    AVAILABLE = "AVAILABLE",
    OUT_OF_SERVICE = "OUT_OF_SERVICE",
}

@Entity("parking_spots")
export class ParkingSpot {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int", unique: true })
    number!: number;

    @Column({
        type: "enum",
        enum: ParkingSpotStatus,
        default: ParkingSpotStatus.AVAILABLE,
    })
    status!: ParkingSpotStatus;
}