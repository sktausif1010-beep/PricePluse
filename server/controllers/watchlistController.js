import Watchlist from "../models/Watchlist.js";
import Product from "../models/Product.js";

export const getWatchlist = async (req, res, next) => {
  try {
    const entries = await Watchlist.find({ user: req.user.id })
      .populate("product")
      .sort({ updatedAt: -1 });
    res.json({
      success: true,
      message: "Watchlist retrieved",
      data: { products: entries.map((entry) => entry.product).filter(Boolean) }
    });
  } catch (error) {
    next(error);
  }
};

export const addToWatchlist = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.productId, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    await Watchlist.updateOne(
      { user: req.user.id, product: product._id },
      { $setOnInsert: { user: req.user.id, product: product._id } },
      { upsert: true }
    );
    res.status(201).json({ success: true, message: "Added to watchlist", data: { product } });
  } catch (error) {
    next(error);
  }
};

export const removeFromWatchlist = async (req, res, next) => {
  try {
    await Watchlist.deleteOne({ user: req.user.id, product: req.params.productId });
    res.json({ success: true, message: "Removed from watchlist", data: {} });
  } catch (error) {
    next(error);
  }
};