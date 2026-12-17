require("dotenv").config();
const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const { connectDB } = require("./config/db");
const { seedDatabase } = require("./seed/seedData");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

function createApp() {
  const app = express();

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Static frontend assets
  app.use(express.static(path.join(__dirname, "public")));

  // Health check
  app.get("/api/health", (_req, res) => {
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    res.json({
      ok: true,
      database: states[mongoose.connection.readyState] || "unknown",
    });
  });

  // API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/orders", orderRoutes);

  // API 404 handler
  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "ไม่พบ API Endpoint ที่ร้องขอ" });
  });

  // Global error handler
  app.use((err, _req, res, _next) => {
    if (err.name === "ValidationError") {
      const firstMsg =
        Object.values(err.errors || {})[0]?.message || "ข้อมูลไม่ถูกต้อง";
      return res.status(400).json({ message: firstMsg });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: "ข้อมูลซ้ำในระบบ" });
    }
    console.error("[Server Error]", err);
    return res
      .status(err.status || 500)
      .json({ message: err.message || "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" });
  });

  return app;
}

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  try {
    await connectDB();
    console.log("[MongoDB] Connected successfully.");

    await seedDatabase({ log: true });

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[ET Coffee] Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[Startup Error]", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
