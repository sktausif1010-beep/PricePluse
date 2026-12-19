import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import Notification from "../models/Notification.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .populate("product")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, message: "Notifications retrieved", data: { notifications } });
  } catch (error) {
    next(error);
  }
});

router.patch("/read-all", async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ success: true, message: "Notifications marked read", data: {} });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/read", async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: { isRead: true } },
      { new: true }
    );
    if (!notification) {
      res.status(404);
      throw new Error("Notification not found");
    }
    res.json({ success: true, message: "Notification marked read", data: { notification } });
  } catch (error) {
    next(error);
  }
});

export default router;