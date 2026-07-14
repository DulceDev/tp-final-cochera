import { AppDataSource } from "../config/data-source";
import { sessionRepository } from "../repositories/session.repository";
import { vehicleRepository } from "../repositories/vehicle.repository";
import { ParkingSession, ParkingSessionStatus } from "../entities/ParkingSession";
import { ParkingSpot, ParkingSpotStatus } from "../entities/ParkingSpot";
import { Vehicle, VehicleType, VehicleStatus } from "../entities/Vehicle";
import { Subscription, SubscriptionStatus } from "../entities/Subscription";
import { Rate } from "../entities/Rate";

interface CheckInInput {
  licensePlate: string;
  ownerName?: string;
  type?: VehicleType;
}

export class SessionService {
  async findAll(): Promise<ParkingSession[]> {
    return sessionRepository.find({
      relations: { vehicle: true, spot: true, subscription: true },
      order: { id: "ASC" },
    });
  }

  // el servidor decide si es sesion de abonado o ocasional
  async checkIn(input: CheckInInput): Promise<ParkingSession> {
    if (!input.licensePlate || typeof input.licensePlate !== "string" || !input.licensePlate.trim()) {
      throw { status: 400, message: "El campo 'licensePlate' es requerido" };
    }
    const plate = input.licensePlate.trim().toUpperCase();

    return AppDataSource.transaction(async (manager) => {
      // buscar o crear vehiculo
      let vehicle = await manager.findOneBy(Vehicle, { licensePlate: plate });

      if (!vehicle) {
        if (!input.ownerName || !input.ownerName.trim()) {
          throw { status: 400, message: "Patente nueva: 'ownerName' es requerido" };
        }
        if (!input.type || !Object.values(VehicleType).includes(input.type)) {
          throw { status: 400, message: "Patente nueva: 'type' invalido (CAR, MOTORCYCLE, PICKUP)" };
        }
        vehicle = manager.create(Vehicle, {
          licensePlate: plate,
          ownerName: input.ownerName.trim(),
          type: input.type,
          status: VehicleStatus.ACTIVE,
        });
        await manager.save(vehicle);
      }

      // vehiculo BLOCKED
      if (vehicle.status === VehicleStatus.BLOCKED) {
        throw { status: 409, message: `El vehiculo ${plate} esta BLOCKED` };
      }

      // sesion ACTIVE por vehiculo
      const openSession = await manager.findOne(ParkingSession, {
        where: { vehicle: { id: vehicle.id }, status: ParkingSessionStatus.ACTIVE },
      });
      if (openSession) {
        throw { status: 409, message: `El vehiculo ${plate} ya tiene una sesion activa` };
      }

      // tiene abono ACTIVE vigente?
      const now = new Date();
      const subscription = await manager.findOne(Subscription, {
        where: { vehicle: { id: vehicle.id }, status: SubscriptionStatus.ACTIVE },
        relations: { spot: true },
      });

      const isValidSubscription =
        subscription !== null &&
        subscription.startDate <= now &&
        subscription.endDate >= now;

      let spot: ParkingSpot;

      if (isValidSubscription && subscription) {
        // sesion de abonado usa el spot reservado
        spot = subscription.spot;

        // no puede haber otra sesion activa en ese spot
        const spotBusy = await manager.findOne(ParkingSession, {
          where: { spot: { id: spot.id }, status: ParkingSessionStatus.ACTIVE },
        });
        if (spotBusy) {
          throw { status: 409, message: `El espacio ${spot.number} ya tiene una sesion activa` };
        }

        const session = manager.create(ParkingSession, {
          entryTime: now,
          exitTime: null,
          amountDue: null,
          status: ParkingSessionStatus.ACTIVE,
          vehicle,
          spot,
          subscription,
        });
        return manager.save(session);
      }

      // se busca el primer spot AVAILABLE que ->
      //   - no este reservado por un abono ACTIVE
      //   - no tenga una sesion ACTIVE encima
      const reservedSpotIds = (
        await manager.find(Subscription, {
          where: { status: SubscriptionStatus.ACTIVE },
          relations: { spot: true },
        })
      ).map((s) => s.spot.id);

      const busySpotIds = (
        await manager.find(ParkingSession, {
          where: { status: ParkingSessionStatus.ACTIVE },
          relations: { spot: true },
        })
      ).map((s) => s.spot.id);

      const excludedIds = [...new Set([...reservedSpotIds, ...busySpotIds])];

      const candidates = await manager.find(ParkingSpot, {
        where: { status: ParkingSpotStatus.AVAILABLE },
        order: { number: "ASC" },
      });

      const freeSpot = candidates.find((c) => !excludedIds.includes(c.id));

      if (!freeSpot) {
        throw { status: 409, message: "No hay espacios disponibles en la cochera" };
      }

      const session = manager.create(ParkingSession, {
        entryTime: now,
        exitTime: null,
        amountDue: null,
        status: ParkingSessionStatus.ACTIVE,
        vehicle,
        spot: freeSpot,
        subscription: null,
      });
      return manager.save(session);
    });
  }

  async checkOut(id: number): Promise<ParkingSession> {
    return AppDataSource.transaction(async (manager) => {
      const session = await manager.findOne(ParkingSession, {
        where: { id },
        relations: { vehicle: true, spot: true, subscription: true },
      });

      if (!session) {
        throw { status: 404, message: `No existe la sesion con id ${id}` };
      }

      // checkout duplicado
      if (session.status === ParkingSessionStatus.COMPLETED) {
        throw { status: 409, message: "La sesion ya está COMPLETED" };
      }

      const exitTime = new Date();
      let amountDue: number;

      if (session.subscription) {
        // sesion de abonado-> ya se cobro por adelantado
        amountDue = 0;
      } else {
        // sesion ocasional-> hourlyRate × horas
        const rate = await manager.findOneBy(Rate, { vehicleType: session.vehicle.type });
        if (!rate) {
          throw { status: 404, message: `No existe tarifa para el tipo ${session.vehicle.type}` };
        }

        const elapsedMs = exitTime.getTime() - session.entryTime.getTime();
        const hours = Math.ceil(elapsedMs / (1000 * 60 * 60));
        const billableHours = Math.max(hours, 1); // minimo 1 hora

        amountDue = billableHours * Number(rate.hourlyRate);
      }

      session.status = ParkingSessionStatus.COMPLETED;
      session.exitTime = exitTime;
      session.amountDue = amountDue;

      return manager.save(session);
    });
  }
}

export const sessionService = new SessionService();