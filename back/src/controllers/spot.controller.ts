import { Request, Response } from "express";
import { spotService } from "../services/spot.service";

export class SpotController {
    async getAll(req: Request, res: Response) {
        try {
            const spots = await spotService.findAll();
            return res.status(200).json(spots);
        } catch (error: any) {
            return res.status(error.status || 500).json({ message: error.message || "Error interno" });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const { number, status } = req.body;
            const spot = await spotService.create(number, status);
            return res.status(201).json(spot);
        } catch (error: any) {
            return res.status(error.status || 500).json({ message: error.message || "Error interno" });
        }
    }

    async updateStatus(req: Request, res: Response) {
        try {
            const id = Number(req.params.id);
            const { status } = req.body;
            const spot = await spotService.updateStatus(id, status);
            return res.status(200).json(spot);
        } catch (error: any) {
            return res.status(error.status || 500).json({ message: error.message || "Error interno" });
        }
    }
}
export const spotController = new SpotController();