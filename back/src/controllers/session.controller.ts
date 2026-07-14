import { Request, Response } from "express";
import { sessionService } from "../services/session.service";

export class SessionController {
  async getAll(req: Request, res: Response) {
    try {
      const sessions = await sessionService.findAll();
      return res.status(200).json(sessions);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async checkIn(req: Request, res: Response) {
    try {
      const { licensePlate, ownerName, type } = req.body;
      const session = await sessionService.checkIn({ licensePlate, ownerName, type });
      return res.status(201).json(session);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }

  async checkOut(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const session = await sessionService.checkOut(id);
      return res.status(200).json(session);
    } catch (error: any) {
      return res.status(error.status || 500).json({ message: error.message || "Error interno" });
    }
  }
}

export const sessionController = new SessionController();