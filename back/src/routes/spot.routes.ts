import { Router } from "express";
import { spotController } from "../controllers/spot.controller";

const router = Router();

router.get("/", (req, res) => spotController.getAll(req, res));
router.post("/", (req, res) => spotController.create(req, res));
router.patch("/:id", (req, res) => spotController.updateStatus(req, res));

export default router;