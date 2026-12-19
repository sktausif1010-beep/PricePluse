import { getAmazonPrice } from "./storeAdapters/amazonAdapter.js";
import { getFlipkartPrice } from "./storeAdapters/flipkartAdapter.js";

export const getProductPrice = async (url) => {
  const hostname = new URL(url).hostname.toLowerCase();

  if (
    hostname === "amazon.in" ||
    hostname.endsWith(".amazon.in")
  ) {
    return getAmazonPrice(url);
  }

  if (
    hostname === "flipkart.com" ||
    hostname.endsWith(".flipkart.com")
  ) {
    return getFlipkartPrice(url);
  }

  throw new Error("Unsupported shopping website");
};