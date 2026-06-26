// server\src\routes\user.routes.js
import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";
import * as userController from "../controllers/user.controller.js";

const router = express.Router();

router.use(authMiddleware);
router.use(requireAdmin);

// ADMIN routes
router.get("/staff", userController.getAllStaff);
router.get("/staff/:id", userController.getStaffById);
router.post("/staff", userController.createStaff);
router.put("/staff/:id", userController.updateStaff);
router.delete("/staff/:id", userController.deleteStaff);

export default router;