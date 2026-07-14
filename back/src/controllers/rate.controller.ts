import { Request, Response } from "express";
import { rateService } from "../services/rate.service";

export class RateController {
  async getAll(req: Request, res: Response) {
    try {
      const rates = await rateService.findAll();
      return res.status(200).json(rates);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { hourlyRate, monthlyRate } = req.body;
      const rate = await rateService.update(id, hourlyRate, monthlyRate);
      return res.status(200).json(rate);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }
}

export const rateController = new RateController();