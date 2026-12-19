import mongoose from "mongoose";

const priceHistorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  method: {
    type: String,
    enum: ["automatic", "manual"],
    required: true
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  recordedAt: {
    type: Date,
    default: Date.now
  }
});

priceHistorySchema.index({ product: 1, recordedAt: -1 });

export default mongoose.model("PriceHistory", priceHistorySchema);