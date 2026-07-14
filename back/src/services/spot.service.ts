import { spotRepository } from "../repositories/spot.repository";
import { ParkingSpot, ParkingSpotStatus } from "../entities/ParkingSpot";

export class SpotService {
    async findAll(): Promise<ParkingSpot[]> {
        return spotRepository.find({ order: { number: "ASC" } });
    }

    async create(number: number, status?: ParkingSpotStatus): Promise<ParkingSpot> {
        if (number === undefined || number === null) {
            throw { status: 400, message: "El campo 'number' es requerido" };
        }
        if (!Number.isInteger(number) || number <= 0) {
            throw { status: 400, message: "'number' debe ser un entero positivo" };
        }
        if (status && !Object.values(ParkingSpotStatus).includes(status)) {
            throw { status: 400, message: "'status' invalido" };
        }

        const existing = await spotRepository.findOneBy({ number });
        if (existing) {
            throw { status: 409, message: `Ya existe un espacio con numero ${number}` };
        }

        const spot = spotRepository.create({
            number,
            status: status ?? ParkingSpotStatus.AVAILABLE,
        });
        return spotRepository.save(spot);
    }

    async updateStatus(id: number, status: ParkingSpotStatus): Promise<ParkingSpot> {
        if (!status || !Object.values(ParkingSpotStatus).includes(status)) {
            throw { status: 400, message: "'status' invalido" };
        }

        const spot = await spotRepository.findOneBy({ id });
        if (!spot) {
            throw { status: 404, message: `No existe el espacio con id ${id}` };
        }
        spot.status = status;
        return spotRepository.save(spot);
    }
}

export const spotService = new SpotService();