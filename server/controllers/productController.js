import Product from "../models/Product.js";
import PriceHistory from "../models/PriceHistory.js";
import Watchlist from "../models/Watchlist.js";
import PriceAlert from "../models/PriceAlert.js";
import { updateProductPrice } from "../services/priceService.js";
import { parseSafeHttpUrl, assertPublicHostname } from "../utils/validators.js";
import { getProductPrice } from "../scrapers/index.js";

const ownProduct = (product, userId) =>
  product.owner && product.owner.toString() === userId;

export const createProduct = async (req, res, next) => {
  try {
    const { name, productUrl, price, image, trackingMode = "manual" } = req.body;
    if (!name?.trim()) throw new Error("Product name is required");
    const mode = ["manual", "automatic"].includes(trackingMode) ? trackingMode : "manual";
    let source = "Other";
    let verifiedUrl = null;
    let detectedPrice = null;

    if (productUrl?.trim()) {
      const url = parseSafeHttpUrl(productUrl.trim());
      await assertPublicHostname(url.hostname);
      verifiedUrl = url.toString();
      source = url.hostname.includes("amazon.") ? "Amazon India" : "Flipkart";
      if (mode === "automatic") {
        try {
          const result = await getProductPrice(verifiedUrl);
          if (result?.price > 0) detectedPrice = result.price;
        } catch (error) {
          // Automatic retrieval is optional; the manual price fallback remains usable.
        }
      }
    }

    const numericPrice = Number(detectedPrice ?? price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      throw new Error("A valid starting price is required");
    }

    const duplicateQuery = verifiedUrl
      ? { owner: req.user.id, productUrl: verifiedUrl }
      : { owner: req.user.id, name: name.trim() };
    const duplicate = await Product.findOne(duplicateQuery);
    if (duplicate) {
      res.status(409);
      throw new Error("This product is already being tracked");
    }

    const product = await Product.create({
      name: name.trim(),
      image: image?.trim() || "",
      productUrl: verifiedUrl,
      source,
      trackingMode: mode,
      owner: req.user.id,
      currentPrice: numericPrice,
      lastCheckedAt: new Date()
    });

    await PriceHistory.create({
      product: product._id,
      price: numericPrice,
      method: detectedPrice ? "automatic" : "manual",
      submittedBy: req.user.id
    });

    await Watchlist.updateOne(
      { user: req.user.id, product: product._id },
      { $setOnInsert: { user: req.user.id, product: product._id } },
      { upsert: true }
    );

    res.status(201).json({
      success: true,
      message: "Product added",
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const search = req.query.search?.trim();
    const filter = { owner: req.user.id };
    if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
      Product.countDocuments(filter)
    ]);
    res.json({
      success: true,
      message: "Products retrieved",
      data: { products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
    });
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    res.json({ success: true, message: "Product retrieved", data: { product } });
  } catch (error) {
    next(error);
  }
};

export const updateProductPriceById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    const price = Number(req.body.price);
    if (!Number.isFinite(price) || price <= 0) throw new Error("Enter a valid price");
    const result = await updateProductPrice({
      productId: product._id,
      price,
      method: "manual",
      userId: req.user.id
    });
    res.json({ success: true, message: "Price updated", data: result });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const update = {};
    if (req.body.name !== undefined) {
      if (!req.body.name.trim()) throw new Error("Product name is required");
      update.name = req.body.name.trim();
    }
    if (req.body.image !== undefined) update.image = req.body.image.trim();
    if (req.body.trackingMode !== undefined) {
      if (!["manual", "automatic"].includes(req.body.trackingMode)) {
        throw new Error("Invalid tracking mode");
      }
      update.trackingMode = req.body.trackingMode;
    }
    if (req.body.productUrl !== undefined) {
      if (!req.body.productUrl.trim()) {
        update.productUrl = null;
        update.source = "Other";
      } else {
        const url = parseSafeHttpUrl(req.body.productUrl.trim());
        await assertPublicHostname(url.hostname);
        update.productUrl = url.toString();
        update.source = url.hostname.includes("amazon.") ? "Amazon India" : "Flipkart";
      }
    }

    const updated = await Product.findByIdAndUpdate(
      product._id,
      { $set: update },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: "Product updated", data: { product: updated } });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    await Promise.all([
      Watchlist.deleteMany({ product: product._id }),
      PriceHistory.deleteMany({ product: product._id }),
      PriceAlert.deleteMany({ product: product._id })
    ]);
    await product.deleteOne();
    res.json({ success: true, message: "Product removed", data: {} });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user.id });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    const range = req.query.range;
    const cutoff = new Date();
    if (range === "week") cutoff.setDate(cutoff.getDate() - 7);
    if (range === "month") cutoff.setMonth(cutoff.getMonth() - 1);
    if (range === "day") cutoff.setDate(cutoff.getDate() - 1);
    const query = { product: product._id };
    if (["day", "week", "month"].includes(range)) query.recordedAt = { $gte: cutoff };
    const history = await PriceHistory.find(query).sort({ recordedAt: 1 });
    const prices = history.map((entry) => entry.price);
    res.json({
      success: true,
      message: "Price history retrieved",
      data: {
        history,
        stats: {
          highest: prices.length ? Math.max(...prices) : null,
          lowest: prices.length ? Math.min(...prices) : null,
          average: prices.length ? prices.reduce((sum, price) => sum + price, 0) / prices.length : null,
          current: product.currentPrice
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req, res, next) => {
  try {
    const [products, activeAlerts, watchlist, total] = await Promise.all([
      Product.find({ owner: req.user.id }).sort({ updatedAt: -1 }).limit(8),
      PriceAlert.countDocuments({ user: req.user.id, status: "active" }),
      Watchlist.countDocuments({ user: req.user.id }),
      Product.countDocuments({ owner: req.user.id })
    ]);

    let potentialSavings = 0;
    let recentPriceChanges = 0;
    let priceDrops = 0;
    const trend = [];
    for (const product of products) {
      const history = await PriceHistory.find({ product: product._id })
        .sort({ recordedAt: -1 })
        .limit(30);
      if (history.length > 1) {
        const latest = history[0].price;
        const previous = history[1].price;
        if (latest < previous) {
          potentialSavings += previous - latest;
          priceDrops += 1;
        }
        if (history[0].recordedAt >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
          recentPriceChanges += 1;
        }
      }
      if (history.length) {
        trend.push({
          productId: product._id,
          name: product.name,
          history: history.reverse().map((entry) => ({
            date: entry.recordedAt,
            price: entry.price
          }))
        });
      }
    }

    res.json({
      success: true,
      message: "Dashboard retrieved",
      data: {
        totalTracked: total,
        activeAlerts,
        watchlist,
        potentialSavings: Number(potentialSavings.toFixed(2)),
        recentPriceChanges,
        priceDrops,
        trend,
        products
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getDeals = async (req, res, next) => {
  try {
    const products = await Product.find({ owner: req.user.id }).sort({ updatedAt: -1 });
    const deals = [];
    for (const product of products) {
      const history = await PriceHistory.find({ product: product._id }).sort({ recordedAt: -1 }).limit(30);
      if (history.length < 2) continue;
      const previous = history[1].price;
      const drop = ((previous - product.currentPrice) / previous) * 100;
      if (drop <= 0) continue;
      const lowest = Math.min(...history.map((entry) => entry.price));
      deals.push({
        product,
        previousPrice: previous,
        dropPercentage: Number(drop.toFixed(2)),
        lowestPrice: lowest
      });
    }
    res.json({ success: true, message: "Deals retrieved", data: { deals } });
  } catch (error) {
    next(error);
  }
};

export const compareProducts = async (req, res, next) => {
  try {
    const ids = (req.query.ids || "").split(",").filter(Boolean).slice(0, 3);
    const products = await Product.find({ _id: { $in: ids }, owner: req.user.id });
    const comparisons = [];
    for (const product of products) {
      const history = await PriceHistory.find({ product: product._id }).sort({ recordedAt: 1 });
      const prices = history.map((entry) => entry.price);
      comparisons.push({
        product,
        lowestPrice: prices.length ? Math.min(...prices) : null,
        highestPrice: prices.length ? Math.max(...prices) : null,
        averagePrice: prices.length ? prices.reduce((sum, price) => sum + price, 0) / prices.length : null
      });
    }
    res.json({ success: true, message: "Comparison retrieved", data: { comparisons } });
  } catch (error) {
    next(error);
  }
};