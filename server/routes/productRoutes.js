import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  createProduct,
  getProducts,
  getProduct,
  updateProductPriceById,
  deleteProduct,
  getHistory,
  getDashboard,
  getDeals,
  compareProducts,
  updateProduct
} from "../controllers/productController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/dashboard", getDashboard);
router.get("/deals", getDeals);
router.get("/compare", compareProducts);
router.post("/", createProduct);
router.get("/", getProducts);
router.get("/:id", getProduct);
router.patch("/:id", updateProduct);
router.post("/:id/price", updateProductPriceById);
router.get("/:id/history", getHistory);
router.delete("/:id", deleteProduct);

export default router;