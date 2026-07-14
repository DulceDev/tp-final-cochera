import { Router } from "express";
import { vehicleController } from "../controllers/vehicle.controller";

const router = Router();

router.get("/", (req, res) => vehicleController.getAll(req, res));
router.post("/", (req, res) => vehicleController.create(req, res));
router.patch("/:id", (req, res) => vehicleController.updateStatus(req, res));

export default router;