import cron from "node-cron";
import Product from "../models/Product.js";
import { getProductPrice } from "../scrapers/index.js";
import { updateProductPrice } from "../services/priceService.js";

const startPriceChecker = () => {
  cron.schedule("0 */6 * * *", async () => {
    console.info("Starting scheduled price check.");
    let products = [];
    try {
      products = await Product.find({
        trackingMode: "automatic",
        isActive: true
      });
    } catch (error) {
      console.error("Could not load products for price check:", error.message);
      return;
    }

    for (const product of products) {
      try {
        const result = await getProductPrice(product.productUrl);

        if (result?.price > 0) {
          await updateProductPrice({
            productId: product._id,
            price: result.price,
            method: "automatic"
          });
        }
      } catch (error) {
        console.error(
          `Price check failed for ${product._id}:`,
          error.message
        );
      }
    }
  }, { noOverlap: true });
  console.info("Automatic price checks scheduled every six hours (server time).");
};

export default startPriceChecker;
