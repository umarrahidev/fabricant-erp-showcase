// server/src/routes/shop.routes.js
import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import * as shopController from '../controllers/shop.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/', shopController.createShop);
router.get('/', shopController.getShops);
router.get('/:id', shopController.getShopById);
router.put('/:id', shopController.updateShop);
router.delete('/:id', shopController.deleteShop);

export default router;
