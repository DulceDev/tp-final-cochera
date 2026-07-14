import { vehicleRepository } from "../repositories/vehicle.repository";
import { Vehicle, VehicleType, VehicleStatus } from "../entities/Vehicle";

export class VehicleService {
  async findAll(): Promise<Vehicle[]> {
    return vehicleRepository.find({ order: { id: "ASC" } });
  }

  async create(
    licensePlate: string,
    ownerName: string,
    type: VehicleType,
    status?: VehicleStatus
  ): Promise<Vehicle> {
    if (!licensePlate || typeof licensePlate !== "string" || !licensePlate.trim()) {
      throw { status: 400, message: "El campo 'licensePlate' es requerido" };
    }
    if (!ownerName || typeof ownerName !== "string" || !ownerName.trim()) {
      throw { status: 400, message: "El campo 'ownerName' es requerido" };
    }
    if (!type || !Object.values(VehicleType).includes(type)) {
      throw { status: 400, message: "'type' invalido. Valores: CAR, MOTORCYCLE, PICKUP" };
    }
    if (status && !Object.values(VehicleStatus).includes(status)) {
      throw { status: 400, message: "'status' invalido. Valores: ACTIVE, BLOCKED" };
    }

    const plate = licensePlate.trim().toUpperCase();

    const existing = await vehicleRepository.findOneBy({ licensePlate: plate });
    if (existing) {
      throw { status: 409, message: `Ya existe un vehiculo con patente ${plate}` };
    }

    const vehicle = vehicleRepository.create({
      licensePlate: plate,
      ownerName: ownerName.trim(),
      type,
      status: status ?? VehicleStatus.ACTIVE,
    });
    return vehicleRepository.save(vehicle);
  }

  async updateStatus(id: number, status: VehicleStatus): Promise<Vehicle> {
    if (!status || !Object.values(VehicleStatus).includes(status)) {
      throw { status: 400, message: "'status' invalido. Valores: ACTIVE, BLOCKED" };
    }

    const vehicle = await vehicleRepository.findOneBy({ id });
    if (!vehicle) {
      throw { status: 404, message: `No existe el vehiculo con id ${id}` };
    }

    vehicle.status = status;
    return vehicleRepository.save(vehicle);
  }
}

export const vehicleService = new VehicleService();