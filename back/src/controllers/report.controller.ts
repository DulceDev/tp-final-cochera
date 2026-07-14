import { Request, Response } from "express";
import { reportService } from "../services/report.service";

export class ReportController {
  async getOccupancy(req: Request, res: Response) {
    try {
      const report = await reportService.getOccupancy();
      return res.status(200).json(report);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }
}

export const reportController = new ReportController();