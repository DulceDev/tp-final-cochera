import { Router } from "express";
import { sessionController } from "../controllers/session.controller";

const router = Router();

router.get("/", (req, res) => sessionController.getAll(req, res));
router.post("/", (req, res) => sessionController.checkIn(req, res));
router.patch("/:id", (req, res) => sessionController.checkOut(req, res));

export default router;