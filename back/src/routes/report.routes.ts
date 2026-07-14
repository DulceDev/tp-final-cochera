import { Router } from "express";
import { reportController } from "../controllers/report.controller";

const router = Router();

router.get("/occupancy", (req, res) => reportController.getOccupancy(req, res));

export default router;