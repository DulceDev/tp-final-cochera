import { AppDataSource } from "../config/data-source";
import { ParkingSpot } from "../entities/ParkingSpot";

export const spotRepository = AppDataSource.getRepository(ParkingSpot);