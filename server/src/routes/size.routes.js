import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { 
  createSize,
  getSizes,
  getSizeById,
  updateSize,
  deleteSize,
} from "../controllers/size.controller.js";


const router = express.Router();

router.use(authMiddleware);

router.post("/", createSize);
router.get("/", getSizes);
router.get("/:id", getSizeById);
router.put("/:id", updateSize);
router.delete("/:id", deleteSize);

export default router;
