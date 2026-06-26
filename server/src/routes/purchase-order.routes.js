import { Router } from "express";
import {
  createPurchaseOrder,
  getAllPurchaseOrders,
  getPurchaseById,
} from "../controllers/purchase-order.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { attachShopFilter } from "../middlewares/shop.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(attachShopFilter);

router.post("/", createPurchaseOrder);
router.get("/", getAllPurchaseOrders);
router.get("/:id", getPurchaseById);

export default router;
