import { Request, Response } from "express";
import { subscriptionService } from "../services/subscription.service";

export class SubscriptionController {
  async getAll(req: Request, res: Response) {
    try {
      const subs = await subscriptionService.findAll();
      return res.status(200).json(subs);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { spotId, vehicleId, licensePlate, ownerName, type } = req.body;
      const sub = await subscriptionService.create({ spotId, vehicleId, licensePlate, ownerName, type });
      return res.status(201).json(sub);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async complete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const sub = await subscriptionService.complete(id);
      return res.status(200).json(sub);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }
}

export const subscriptionController = new SubscriptionController();