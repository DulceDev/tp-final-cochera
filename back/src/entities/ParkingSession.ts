import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Vehicle } from "./Vehicle";
import { ParkingSpot } from "./ParkingSpot";
import { Subscription } from "./Subscription";

export enum ParkingSessionStatus {
    ACTIVE = "ACTIVE",
    COMPLETED = "COMPLETED",
}

@Entity("parking_sessions")
export class ParkingSession {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "timestamptz" })
    entryTime!: Date;

    @Column({ type: "timestamptz", nullable: true })
    exitTime!: Date | null;

    @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
    amountDue!: number | null;

    @Column({
        type: "enum",
        enum: ParkingSessionStatus,
        default: ParkingSessionStatus.ACTIVE,
    })
    status!: ParkingSessionStatus;

    @ManyToOne(() => Vehicle, { nullable: false })
    @JoinColumn({ name: "vehicle_id" })
    vehicle!: Vehicle;

    @ManyToOne(() => ParkingSpot, { nullable: false })
    @JoinColumn({ name: "spot_id" })
    spot!: ParkingSpot;

    @ManyToOne(() => Subscription, { nullable: true })
    @JoinColumn({ name: "subscription_id" })
    subscription!: Subscription | null;
}