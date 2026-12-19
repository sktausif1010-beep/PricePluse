import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert
} from "../controllers/alertController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", getAlerts);
router.post("/", createAlert);
router.patch("/:id", updateAlert);
router.delete("/:id", deleteAlert);

export default router;