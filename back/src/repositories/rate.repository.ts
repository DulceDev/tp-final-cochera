import { AppDataSource } from "../config/data-source";
import { Rate } from "../entities/Rate";

export const rateRepository = AppDataSource.getRepository(Rate);