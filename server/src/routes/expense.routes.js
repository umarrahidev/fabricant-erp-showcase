import { Router } from "express";
import {
  createExpense,
  getExpenses,
  deleteExpense,
  getExpenseById,
  updateExpense,
} from "../controllers/expense.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { attachShopFilter } from "../middlewares/shop.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(attachShopFilter);

router.post("/", createExpense);
router.get("/", getExpenses);
router.get("/:id", getExpenseById);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

export default router;
