import { Router } from "express";
import { rateController } from "../controllers/rate.controller";

const router = Router();

router.get("/", (req, res) => rateController.getAll(req, res));
router.patch("/:id", (req, res) => rateController.update(req, res));

export default router;