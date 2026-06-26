// server/src/routes/dashboard-routes.js
import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { attachShopFilter } from "../middlewares/shop.middleware.js";
import { 
  getDashboardSummary, 
  getMonthlyAnalytics, 
  getRecentActivity, 
  getExpenseBreakdown,
  getTopProducts
} from "../controllers/dashboard.controller.js";

const router = express.Router();

router.use(authMiddleware);
router.use(attachShopFilter);

router.get("/summary", getDashboardSummary);
router.get("/charts", getMonthlyAnalytics);
router.get("/activity", getRecentActivity);
router.get("/expenses", getExpenseBreakdown);
router.get("/top-items", getTopProducts);



export default router;