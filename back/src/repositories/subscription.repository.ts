import { AppDataSource } from "../config/data-source";
import { Subscription } from "../entities/Subscription";

export const subscriptionRepository = AppDataSource.getRepository(Subscription);