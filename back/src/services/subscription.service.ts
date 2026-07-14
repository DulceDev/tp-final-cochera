import { subscriptionRepository } from "../repositories/subscription.repository";
import { spotRepository } from "../repositories/spot.repository";
import { vehicleRepository } from "../repositories/vehicle.repository";
import { rateRepository } from "../repositories/rate.repository";
import { sessionRepository } from "../repositories/session.repository";
import { Subscription, SubscriptionStatus } from "../entities/Subscription";
import { ParkingSpotStatus } from "../entities/ParkingSpot";
import { Vehicle, VehicleType, VehicleStatus } from "../entities/Vehicle";
import { ParkingSessionStatus } from "../entities/ParkingSession";
import { addOneMonth } from "../utils/date.utils";

interface CreateSubscriptionInput {
  spotId: number;
  vehicleId?: number;
  licensePlate?: string;
  ownerName?: string;
  type?: VehicleType;
}

export class SubscriptionService {
  async findAll(): Promise<Subscription[]> {
    return subscriptionRepository.find({
      relations: { vehicle: true, spot: true },
      order: { id: "ASC" },
    });
  }

  // busca el vehiculo por id o por patente
  // o lo crea si la patente es nueva
  private async resolveVehicle(input: CreateSubscriptionInput): Promise<Vehicle> {
    if (input.vehicleId !== undefined) {
      const vehicle = await vehicleRepository.findOneBy({ id: input.vehicleId });
      if (!vehicle) {
        throw { status: 404, message: `No existe el vehiculo con id ${input.vehicleId}` };
      }
      return vehicle;
    }

    if (!input.licensePlate || typeof input.licensePlate !== "string" || !input.licensePlate.trim()) {
      throw { status: 400, message: "Debe enviar 'vehicleId' o 'licensePlate'" };
    }

    const plate = input.licensePlate.trim().toUpperCase();
    const existing = await vehicleRepository.findOneBy({ licensePlate: plate });
    if (existing) return existing;

    // la patente es nueva -> crea el vehiculo y para se
    // necesita ownerName y type
    if (!input.ownerName || !input.ownerName.trim()) {
      throw { status: 400, message: "Patente nueva: 'ownerName' es requerido" };
    }
    if (!input.type || !Object.values(VehicleType).includes(input.type)) {
      throw { status: 400, message: "Patente nueva: 'type' invalido (CAR, MOTORCYCLE, PICKUP)" };
    }

    const newVehicle = vehicleRepository.create({
      licensePlate: plate,
      ownerName: input.ownerName.trim(),
      type: input.type,
      status: VehicleStatus.ACTIVE,
    });
    return vehicleRepository.save(newVehicle);
  }

  async create(input: CreateSubscriptionInput): Promise<Subscription> {
    if (input.spotId === undefined || !Number.isInteger(input.spotId)) {
      throw { status: 400, message: "'spotId' es requerido y debe ser un entero" };
    }

    // Resuelve vehiculo (busca o crea)
    const vehicle = await this.resolveVehicle(input);

    // vehiculos BLOCKED no pueden tener abono
    if (vehicle.status === VehicleStatus.BLOCKED) {
      throw { status: 409, message: `El vehiculo ${vehicle.licensePlate} esta BLOCKED` };
    }

    // busca el espacio
    const spot = await spotRepository.findOneBy({ id: input.spotId });
    if (!spot) {
      throw { status: 404, message: `No existe el espacio con id ${input.spotId}` };
    }

    // espacio OUT_OF_SERVICE no puede reservarse
    if (spot.status === ParkingSpotStatus.OUT_OF_SERVICE) {
      throw { status: 409, message: `El espacio ${spot.number} esta OUT_OF_SERVICE` };
    }

    // el espacio no puede estar reservado por otro abono ACTIVE
    const spotTaken = await subscriptionRepository.findOne({
      where: { spot: { id: spot.id }, status: SubscriptionStatus.ACTIVE },
    });
    if (spotTaken) {
      throw { status: 409, message: `El espacio ${spot.number} ya esta reservado por un abono activo` };
    }

    // obtenine la tarifa vigente del tipo de vehiculo
    const rate = await rateRepository.findOneBy({ vehicleType: vehicle.type });
    if (!rate) {
      throw { status: 404, message: `No existe tarifa para el tipo ${vehicle.type}` };
    }

    // calcular fechas y monto (el cliente no los envia)
    const startDate = new Date();
    const endDate = addOneMonth(startDate);
    const amountDue = Number(rate.monthlyRate);

    const subscription = subscriptionRepository.create({
      startDate,
      endDate,
      amountDue,
      status: SubscriptionStatus.ACTIVE,
      vehicle,
      spot,
    });

    return subscriptionRepository.save(subscription);
  }

  // corte anicipado del abono
  async complete(id: number): Promise<Subscription> {
    const subscription = await subscriptionRepository.findOne({
      where: { id },
      relations: { vehicle: true, spot: true },
    });
    if (!subscription) {
      throw { status: 404, message: `No existe el abono con id ${id}` };
    }

    if (subscription.status === SubscriptionStatus.COMPLETED) {
      throw { status: 409, message: "El abono ya está COMPLETED" };
    }

    // no puede haber una sesion ACTIVE bajo este abono
    const activeSession = await sessionRepository.findOne({
      where: {
        subscription: { id: subscription.id },
        status: ParkingSessionStatus.ACTIVE,
      },
    });
    if (activeSession) {
      throw {
        status: 409,
        message: "No se puede cortar el abono: hay una sesion activa. El vehiculo debe egresar primero.",
      };
    }

    // al pasar a COMPLETED el espacio queda libre automaticamente
    // (deja de contar como abono ACTIVE) y no hay reintegro
    subscription.status = SubscriptionStatus.COMPLETED;
    return subscriptionRepository.save(subscription);
  }
}

export const subscriptionService = new SubscriptionService();