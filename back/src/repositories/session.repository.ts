import { AppDataSource } from "../config/data-source";
import { ParkingSession } from "../entities/ParkingSession";

export const sessionRepository = AppDataSource.getRepository(ParkingSession);