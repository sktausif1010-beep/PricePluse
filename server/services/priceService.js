import Product from "../models/Product.js";
import PriceHistory from "../models/PriceHistory.js";
import { checkPriceAlerts } from "./alertService.js";
import Notification from "../models/Notification.js";

export const updateProductPrice = async ({
  productId,
  price,
  method,
  userId = null
}) => {
  const currentPrice = Number(price);
  if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
    throw new Error("Invalid product price");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const previousPrice = Number(product.currentPrice);
  let history = null;
  if (previousPrice !== currentPrice) {
    history = await PriceHistory.create({
      product: productId,
      price: currentPrice,
      method,
      submittedBy: userId
    });
    if (currentPrice < previousPrice) {
      const message = `${product.name} dropped from INR ${previousPrice} to INR ${currentPrice}.`;
      const recent = await Notification.findOne({
        user: product.owner,
        product: productId,
        type: "price_drop",
        message,
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });
      if (product.owner && !recent) {
        await Notification.create({
          user: product.owner,
          product: productId,
          message,
          type: "price_drop",
          emailStatus: "not_required"
        });
      }
    }
  }

  product.currentPrice = currentPrice;
  product.lastCheckedAt = new Date();

  await product.save();

  await checkPriceAlerts(productId, currentPrice, previousPrice);

  return {
    product,
    history
  };
};
