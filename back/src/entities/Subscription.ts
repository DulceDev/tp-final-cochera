import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Vehicle } from "./Vehicle";
import { ParkingSpot } from "./ParkingSpot";

export enum SubscriptionStatus {
    ACTIVE = "ACTIVE",
    COMPLETED = "COMPLETED",
}

@Entity("subscriptions")
export class Subscription {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "timestamptz" })
    startDate!: Date;

    @Column({ type: "timestamptz" })
    endDate!: Date;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    amountDue!: number;

    @Column({
        type: "enum",
        enum: SubscriptionStatus,
        default: SubscriptionStatus.ACTIVE,
    })
    status!: SubscriptionStatus;

    @ManyToOne(() => Vehicle, { nullable: false })
    @JoinColumn({ name: "vehicle_id" })
    vehicle!: Vehicle;

    @ManyToOne(() => ParkingSpot, { nullable: false })
    @JoinColumn({ name: "spot_id" })
    spot!: ParkingSpot;
}