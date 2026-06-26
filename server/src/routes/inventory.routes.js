import { Router } from "express";
import {
  getInventory,
  getInventoryByProductId,
} from "../controllers/inventory.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { attachShopFilter } from "../middlewares/shop.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(attachShopFilter); // Inventory is SHOP scoped

router.get("/", getInventory);
router.get("/item/:itemId", getInventoryByProductId);

export default router;
