import { Request, Response } from "express";
import { vehicleService } from "../services/vehicle.service";

export class VehicleController {
  async getAll(req: Request, res: Response) {
    try {
      const vehicles = await vehicleService.findAll();
      return res.status(200).json(vehicles);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { licensePlate, ownerName, type, status } = req.body;
      const vehicle = await vehicleService.create(licensePlate, ownerName, type, status);
      return res.status(201).json(vehicle);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async updateStatus(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;
      const vehicle = await vehicleService.updateStatus(id, status);
      return res.status(200).json(vehicle);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }
}

export const vehicleController = new VehicleController();