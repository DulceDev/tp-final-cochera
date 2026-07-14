import { Router } from "express";
import { subscriptionController } from "../controllers/subscription.controller";

const router = Router();

router.get("/", (req, res) => subscriptionController.getAll(req, res));
router.post("/", (req, res) => subscriptionController.create(req, res));
router.patch("/:id", (req, res) => subscriptionController.complete(req, res));

export default router;