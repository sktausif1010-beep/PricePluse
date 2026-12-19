import mongoose from "mongoose";

const priceAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  targetPrice: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ["active", "triggered", "paused"],
    default: "active"
  },
  triggeredAt: Date
}, { timestamps: true });

priceAlertSchema.index({ user: 1, product: 1 }, { unique: true });
priceAlertSchema.index({ status: 1, product: 1 });

export default mongoose.model("PriceAlert", priceAlertSchema);