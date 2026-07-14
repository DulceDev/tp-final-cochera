import { AppDataSource } from "../config/data-source";
import { ParkingSpot, ParkingSpotStatus } from "../entities/ParkingSpot";
import { ParkingSession, ParkingSessionStatus } from "../entities/ParkingSession";
import { Subscription, SubscriptionStatus } from "../entities/Subscription";
import { Between, IsNull, Not } from "typeorm";

export interface OccupancyReport {
  totalSpots: number;
  occupiedSpots: number;
  availableSpots: number;
  occupancyPercentage: number;
  revenueToday: number;
}

export class ReportService {
  async getOccupancy(): Promise<OccupancyReport> {
    const spotRepo = AppDataSource.getRepository(ParkingSpot);
    const sessionRepo = AppDataSource.getRepository(ParkingSession);
    const subRepo = AppDataSource.getRepository(Subscription);

    const allSpots = await spotRepo.find();
    const totalSpots = allSpots.length;

    const activeSessions = await sessionRepo.find({
      where: { status: ParkingSessionStatus.ACTIVE },
      relations: { spot: true },
    });
    const activeSubs = await subRepo.find({
      where: { status: SubscriptionStatus.ACTIVE },
      relations: { spot: true },
    });

    const occupiedIds = new Set<number>([
      ...activeSessions.map((s) => s.spot.id),
      ...activeSubs.map((s) => s.spot.id),
    ]);
    const occupiedSpots = occupiedIds.size;

    const availableSpots = allSpots.filter(
      (spot) =>
        spot.status === ParkingSpotStatus.AVAILABLE && !occupiedIds.has(spot.id)
    ).length;

    const occupancyPercentage = totalSpots === 0 ? 0 : Math.round((occupiedSpots / totalSpots) * 100);

    const { startOfDay, endOfDay } = getTodayRange();

    const todaySessions = await sessionRepo.find({
      where: {
        status: ParkingSessionStatus.COMPLETED,
        exitTime: Between(startOfDay, endOfDay),
        subscription: IsNull(),
      },
    });
    const sessionsRevenue = todaySessions.reduce(
      (sum, s) => sum + Number(s.amountDue ?? 0),
      0
    );

    const todaySubs = await subRepo.find({
      where: { startDate: Between(startOfDay, endOfDay) },
    });
    const subsRevenue = todaySubs.reduce(
      (sum, s) => sum + Number(s.amountDue),
      0
    );

    const revenueToday = sessionsRevenue + subsRevenue;

    return {
      totalSpots,
      occupiedSpots,
      availableSpots,
      occupancyPercentage,
      revenueToday,
    };
  }
}

function getTodayRange(): { startOfDay: Date; endOfDay: Date } {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  return { startOfDay, endOfDay };
}

export const reportService = new ReportService();