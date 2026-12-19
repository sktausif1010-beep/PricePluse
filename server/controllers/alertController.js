import PriceAlert from "../models/PriceAlert.js";
import Product from "../models/Product.js";

export const getAlerts = async (req, res, next) => {
  try {
    const alerts = await PriceAlert.find({ user: req.user.id })
      .populate("product")
      .sort({ createdAt: -1 });
    res.json({ success: true, message: "Alerts retrieved", data: { alerts } });
  } catch (error) {
    next(error);
  }
};

export const createAlert = async (req, res, next) => {
  try {
    const targetPrice = Number(req.body.targetPrice);
    if (!Number.isFinite(targetPrice) || targetPrice <= 0) throw new Error("Enter a valid target price");
    const product = await Product.findOne({ _id: req.body.productId, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    const alert = await PriceAlert.findOneAndUpdate(
      { user: req.user.id, product: product._id },
      { $set: { targetPrice, status: "active", triggeredAt: undefined } },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json({ success: true, message: "Alert saved", data: { alert } });
  } catch (error) {
    next(error);
  }
};

export const updateAlert = async (req, res, next) => {
  try {
    const update = {};
    if (req.body.targetPrice !== undefined) {
      const targetPrice = Number(req.body.targetPrice);
      if (!Number.isFinite(targetPrice) || targetPrice <= 0) throw new Error("Enter a valid target price");
      update.targetPrice = targetPrice;
    }
    if (req.body.status !== undefined) {
      if (!["active", "paused", "triggered"].includes(req.body.status)) throw new Error("Invalid alert status");
      update.status = req.body.status;
      if (req.body.status === "active") update.triggeredAt = undefined;
    }
    const alert = await PriceAlert.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: update },
      { new: true, runValidators: true }
    ).populate("product");
    if (!alert) {
      res.status(404);
      throw new Error("Alert not found");
    }
    res.json({ success: true, message: "Alert updated", data: { alert } });
  } catch (error) {
    next(error);
  }
};

export const deleteAlert = async (req, res, next) => {
  try {
    const alert = await PriceAlert.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!alert) {
      res.status(404);
      throw new Error("Alert not found");
    }
    res.json({ success: true, message: "Alert deleted", data: {} });
  } catch (error) {
    next(error);
  }
};