import http from "http";
import path from "path";
import express from "express";
import { fileURLToPath } from "url";
import { dirname } from "path";

import app from "./src/app.js";
import sequelize from "./src/config/db.js";
import "./src/models/associations.model.js"; // Ensure associations are loaded before sync
import { runSeeders } from "./src/seeders/index.js";

// -------------------------------------
// Fix __dirname for ES Modules
// -------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// -------------------------------------
// Serve frontend build
// -------------------------------------
const distPath = path.join(__dirname, "dist");

app.use(express.static(distPath));

// -------------------------------------
// SPA fallback (React Router fix)
// -------------------------------------
app.get("*", (req, res, next) => {
  // ignore API routes
  if (req.path.startsWith("/api")) return next();

  // ignore static files
  if (path.extname(req.path)) {
    return res.status(404).send("Not Found");
  }

  res.sendFile(path.join(distPath, "index.html"));
});

// -------------------------------------
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// -------------------------------------
const startServer = async () => {
  try {
    // DB connect
    await sequelize.authenticate();
    console.log("✅ Database connected");

    // Sync models
    await sequelize.sync();
    console.log("✅ Tables synced");

    // Run custom seeders
    await runSeeders();

    // Start server
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Server failed to start:", error);
    process.exit(1);
  }
};

startServer();
