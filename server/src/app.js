import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import logger from "./utils/logger.util.js";

dotenv.config();

// Routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import profileRoutes from './routes/profile.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import customerRoutes from './routes/customer.routes.js';
import productRoutes from './routes/item.routes.js';
import orderRoutes from './routes/order.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import categoryRoutes from './routes/category.routes.js';
import sizeRoutes from './routes/size.routes.js';
import shopRoutes from './routes/shop.routes.js';
import vendorRoutes from './routes/vendor.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import purchaseOrderRoutes from './routes/purchase-order.routes.js';
import materialRoutes from './routes/material.routes.js';

const app = express();

// -----------------------------------
// Directory Fix
// -----------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -----------------------------------
// Middlewares
// -----------------------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'uploads' directory
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// -----------------------------------
// Logger (simple dev logger)
// -----------------------------------
// if (process.env.NODE_ENV === "development" || true) { // Enabled for dev by default
//   app.use((req, res, next) => {
//     logger.info(`📌 ${req.method} ${req.url}`);
//     next();
//   });
// }

// -----------------------------------
// CORS
// -----------------------------------
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow Postman / mobile

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.warn("❌ Blocked by CORS:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);


// -----------------------------------
// Routes
// -----------------------------------
const v1 = "/api/v1";

app.use(`${v1}/auth`, authRoutes);
app.use(`${v1}/users`, userRoutes);
app.use(`${v1}/profile`, profileRoutes);
app.use(`${v1}/shops`, shopRoutes);
app.use(`${v1}/categories`, categoryRoutes);
app.use(`${v1}/sizes`, sizeRoutes);
app.use(`${v1}/items`, productRoutes);
app.use(`${v1}/customers`, customerRoutes);
app.use(`${v1}/orders`, orderRoutes);
app.use(`${v1}/payments`, paymentRoutes);
app.use(`${v1}/expenses`, expenseRoutes);
app.use(`${v1}/dashboard`, dashboardRoutes);
app.use(`${v1}/vendors`, vendorRoutes);
app.use(`${v1}/inventory`, inventoryRoutes);
app.use(`${v1}/purchase-orders`, purchaseOrderRoutes);
app.use(`${v1}/materials`, materialRoutes);


// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "Fabrication Management API" });
});

export default app;