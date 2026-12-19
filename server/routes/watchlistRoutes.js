import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist
} from "../controllers/watchlistController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", getWatchlist);
router.post("/:productId", addToWatchlist);
router.delete("/:productId", removeFromWatchlist);

export default router;