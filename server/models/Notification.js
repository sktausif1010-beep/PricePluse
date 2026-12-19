import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product"
  },
  message: String,
  type: {
    type: String,
    default: "price_drop"
  },
  isRead: {
    type: Boolean,
    default: false
  },
  emailStatus: {
    type: String,
    enum: ["not_required", "pending", "sent", "failed"],
    default: "not_required"
  },
  emailAttempts: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

notificationSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);