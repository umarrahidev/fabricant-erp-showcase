import { Router } from "express";
import { addPayment, getAllPayments, getPaymentById, updatePayment } from "../controllers/payment.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { attachShopFilter } from "../middlewares/shop.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(attachShopFilter);

router.get("/", getAllPayments);
router.get("/:id", getPaymentById);
router.post("/", addPayment);
router.put("/:id", updatePayment);


export default router;
