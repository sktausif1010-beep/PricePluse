import PriceAlert from "../models/PriceAlert.js";
import Notification from "../models/Notification.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { sendEmailIfConfigured } from "./emailService.js";

const formatINR = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
}).format(Number(value) || 0);

const escapeHtml = (value) => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

const productUrl = (productId) => {
  const baseUrl = (process.env.APP_URL || process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")[0]
    .trim()
    .replace(/\/+$/, "");
  return `${baseUrl}/product/${productId}`;
};

const buildPriceAlertEmail = ({ userName, productName, previousPrice, currentPrice, targetPrice, url }) => {
  const safeName = escapeHtml(userName || "there");
  const safeProduct = escapeHtml(productName);
  const safeUrl = escapeHtml(url);
  const previous = formatINR(previousPrice);
  const current = formatINR(currentPrice);
  const target = formatINR(targetPrice);
  const text = [
    `Hello ${userName || "there"},`,
    "",
    "Good news! The product you are tracking has reached your target price.",
    `Product: ${productName}`,
    `Previous Price: ${previous}`,
    `Current Price: ${current}`,
    `Your Target Price: ${target}`,
    "",
    `Review the updated price history: ${url}`,
    "",
    "You are receiving this email because you created a price alert on PricePulse."
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#080d0b;color:#f9fafb;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#101714;border:1px solid #202a25;border-radius:16px"><tr><td style="padding:28px 30px"><div style="font-size:22px;font-weight:700;color:#f9fafb">Price<span style="color:#10b981">Pulse</span></div><p style="margin:26px 0 8px;color:#34d399;font-size:12px;font-weight:700;letter-spacing:1px">PRICE ALERT</p><h1 style="margin:0 0 16px;font-size:25px;line-height:1.3">Your target price has been reached</h1><p style="margin:0 0 18px;color:#c3cdc7;line-height:1.6">Hello ${safeName},<br>Good news! The product you are tracking has reached your target price.</p><div style="padding:18px;border:1px solid #26372e;border-radius:12px;background:#0b120f"><p style="margin:0 0 15px;font-size:16px;font-weight:700">${safeProduct}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="color:#aeb9b2;font-size:14px;line-height:2"><tr><td>Previous Price</td><td align="right" style="color:#f9fafb">${previous}</td></tr><tr><td>Current Price</td><td align="right" style="color:#34d399;font-weight:700">${current}</td></tr><tr><td>Your Target Price</td><td align="right" style="color:#f9fafb">${target}</td></tr></table></div><div style="margin:24px 0 22px"><a href="${safeUrl}" style="display:inline-block;padding:13px 20px;border-radius:9px;background:#10b981;color:#052016;text-decoration:none;font-size:14px;font-weight:700">View Product</a></div><p style="margin:0;color:#8f9c94;font-size:12px;line-height:1.6">You’re receiving this email because you created a price alert on PricePulse.</p></td></tr></table></body></html>`;
  return { text, html };
};

const logAlertFailure = (alert, error) => {
  const code = error?.code ? ` (${error.code})` : "";
  console.error(`Price alert processing failed for alert ${alert._id}${code}.`);
};

export const checkPriceAlerts = async (productId, price, previousPrice = price) => {
  const currentPrice = Number(price);
  const oldPrice = Number(previousPrice);
  if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
    throw new Error("Invalid price supplied to alert checker");
  }

  const product = await Product.findById(productId);
  if (!product) return { triggered: 0 };

  const matchingAlerts = await PriceAlert.find({
    product: productId,
    status: "active",
    targetPrice: { $gte: currentPrice }
  });
  let triggered = 0;

  for (const alert of matchingAlerts) {
    const triggeredAt = new Date();
    try {
      const user = await User.findById(alert.user);
      // Atomic claim: only one request or overlapping cron run can trigger this active alert.
      const claim = await PriceAlert.updateOne(
        { _id: alert._id, status: "active", targetPrice: { $gte: currentPrice } },
        { $set: { status: "triggered", triggeredAt } }
      );
      if (claim.modifiedCount !== 1) continue;

      const message = `${product.name} reached your target price of ${formatINR(alert.targetPrice)}. Current price: ${formatINR(currentPrice)}.`;
      let notification;
      try {
        notification = await Notification.create({
          user: alert.user,
          product: productId,
          message,
          type: "price_drop",
          emailStatus: user ? "pending" : "failed",
          emailAttempts: 0
        });
      } catch (error) {
        // Allow a later price update to retry if the in-app event could not be persisted.
        await PriceAlert.updateOne(
          { _id: alert._id, status: "triggered", triggeredAt },
          { $set: { status: "active" }, $unset: { triggeredAt: 1 } }
        );
        throw error;
      }
      triggered += 1;

      if (!user) {
        console.warn(`Price alert ${alert._id} triggered, but its user record is unavailable; email was not sent.`);
        continue;
      }

      const { text, html } = buildPriceAlertEmail({
        userName: user.name,
        productName: product.name,
        previousPrice: Number.isFinite(oldPrice) ? oldPrice : currentPrice,
        currentPrice,
        targetPrice: Number(alert.targetPrice),
        url: productUrl(productId)
      });
      const emailResult = await sendEmailIfConfigured({
        to: user.email,
        subject: "PricePulse Alert: Your Target Price Has Been Reached!",
        text,
        html
      });

      notification.emailStatus = emailResult === "sent"
        ? "sent"
        : emailResult === "not_configured" ? "not_required" : "failed";
      notification.emailAttempts = emailResult === "not_configured" ? 0 : 1;
      await notification.save();
    } catch (error) {
      logAlertFailure(alert, error);
    }
  }

  return { triggered };
};
