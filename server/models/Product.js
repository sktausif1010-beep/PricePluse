import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  image: String,
  productUrl: {
    type: String,
    default: null
  },
  source: {
    type: String,
    enum: ["Amazon India", "Flipkart", "Other"],
    required: true
  },
  trackingMode: {
    type: String,
    enum: ["automatic", "manual"],
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  currentPrice: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: "INR"
  },
  lastCheckedAt: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

productSchema.index({ owner: 1, productUrl: 1 });
productSchema.index({ owner: 1, name: 1 });

export default mongoose.model("Product", productSchema);