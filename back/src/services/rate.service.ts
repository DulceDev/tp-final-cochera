import { rateRepository } from "../repositories/rate.repository";
import { Rate } from "../entities/Rate";

export class RateService {
  async findAll(): Promise<Rate[]> {
    return rateRepository.find({ order: { id: "ASC" } });
  }

  async update(
    id: number,
    hourlyRate?: number,
    monthlyRate?: number
  ): Promise<Rate> {
    const rate = await rateRepository.findOneBy({ id });
    if (!rate) {
      throw { status: 404, message: `No existe la tarifa con id ${id}` };
    }

    if (hourlyRate === undefined && monthlyRate === undefined) {
      throw { status: 400, message: "Debe enviar 'hourlyRate' y/o 'monthlyRate'" };
    }

    if (hourlyRate !== undefined) {
      if (typeof hourlyRate !== "number" || hourlyRate <= 0) {
        throw { status: 400, message: "'hourlyRate' debe ser un numero mayor a 0" };
      }
      rate.hourlyRate = hourlyRate;
    }

    if (monthlyRate !== undefined) {
      if (typeof monthlyRate !== "number" || monthlyRate <= 0) {
        throw { status: 400, message: "'monthlyRate' debe ser un numero mayor a 0" };
      }
      rate.monthlyRate = monthlyRate;
    }

    return rateRepository.save(rate);
  }

  async findByVehicleType(vehicleType: string): Promise<Rate> {
    const rate = await rateRepository.findOneBy({ vehicleType: vehicleType as any });
    if (!rate) {
      throw { status: 404, message: `No existe tarifa para el tipo ${vehicleType}` };
    }
    return rate;
  }
}

export const rateService = new RateService();