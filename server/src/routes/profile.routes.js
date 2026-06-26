import { Router } from 'express';
import { getProfileInfo, updateProfileInfo, updateProfilePicture, changePassword } from '../controllers/profile.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { uploadProfilePictureMiddleware } from "../middlewares/upload.middleware.js";

const router = Router();

router.get('/me', authMiddleware, getProfileInfo);
router.put('/update', authMiddleware, updateProfileInfo);
router.put(
  "/update-picture",
  authMiddleware,
  uploadProfilePictureMiddleware,
  updateProfilePicture,
);
router.put('/change-password', authMiddleware, changePassword);

export default router;