const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const {
  uploadSingleImage,
  removeUploadedImageIfOwned,
} = require("../middleware/upload");

const router = express.Router();

function parseBooleanInput(value, fallback = true) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase();
    if (lower === "true" || lower === "1" || lower === "on") return true;
    if (lower === "false" || lower === "0" || lower === "off") return false;
  }
  return fallback;
}

// GET /api/products
router.get("/", async (req, res, next) => {
  try {
    const { category, search, availableOnly } = req.query;
    const filter = {};

    if (category && category !== "all") {
      filter.category = category;
    }

    if (availableOnly === "true") {
      filter.isAvailable = true;
    }

    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const products = await Product.find(filter).sort({
      legacyId: 1,
      createdAt: 1,
    });

    return res.json({
      products,
      categories: Product.CATEGORIES,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "รหัสสินค้าไม่ถูกต้อง" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "ไม่พบสินค้าที่ต้องการ" });
    }

    return res.json({ product });
  } catch (err) {
    return next(err);
  }
});

// POST /api/products (Admin only)
router.post(
  "/",
  requireAuth,
  requireAdmin,
  uploadSingleImage,
  async (req, res, next) => {
    try {
      const { name, category, description, price, image, isAvailable } =
        req.body || {};

      if (!name || !String(name).trim()) {
        return res.status(400).json({ message: "กรุณากรอกชื่อสินค้า" });
      }

      if (!category || !Product.CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "กรุณาเลือกหมวดหมู่ที่ถูกต้อง" });
      }

      const parsedPrice = Number(price);
      if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
        return res
          .status(400)
          .json({ message: "กรุณาระบุราคาสินค้าเป็นตัวเลขที่ถูกต้อง (>= 0)" });
      }

      let imagePath = "menu-image/Coffee-Logo.jpeg";
      if (req.file) {
        imagePath = `uploads/${req.file.filename}`;
      } else if (image && String(image).trim()) {
        imagePath = String(image).trim();
      }

      const product = await Product.create({
        name: String(name).trim(),
        category,
        description: description ? String(description).trim() : "",
        price: parsedPrice,
        image: imagePath,
        isAvailable: parseBooleanInput(isAvailable, true),
      });

      return res.status(201).json({
        message: "เพิ่มสินค้าสำเร็จ",
        product,
      });
    } catch (err) {
      if (req.file) {
        removeUploadedImageIfOwned(`uploads/${req.file.filename}`);
      }
      return next(err);
    }
  }
);

// PUT /api/products/:id (Admin only)
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  uploadSingleImage,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        if (req.file) {
          removeUploadedImageIfOwned(`uploads/${req.file.filename}`);
        }
        return res.status(400).json({ message: "รหัสสินค้าไม่ถูกต้อง" });
      }

      const product = await Product.findById(id);
      if (!product) {
        if (req.file) {
          removeUploadedImageIfOwned(`uploads/${req.file.filename}`);
        }
        return res.status(404).json({ message: "ไม่พบสินค้าที่ต้องการแก้ไข" });
      }

      const { name, category, description, price, image, isAvailable } =
        req.body || {};

      if (name !== undefined) {
        if (!String(name).trim()) {
          return res.status(400).json({ message: "ชื่อสินค้าต้องไม่ว่าง" });
        }
        product.name = String(name).trim();
      }

      if (category !== undefined) {
        if (!Product.CATEGORIES.includes(category)) {
          return res.status(400).json({ message: "หมวดหมู่สินค้าไม่ถูกต้อง" });
        }
        product.category = category;
      }

      if (description !== undefined) {
        product.description = String(description).trim();
      }

      if (price !== undefined) {
        const parsedPrice = Number(price);
        if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
          return res
            .status(400)
            .json({ message: "ราคาสินค้าต้องเป็นตัวเลขที่ไม่ติดลบ" });
        }
        product.price = parsedPrice;
      }

      if (isAvailable !== undefined) {
        product.isAvailable = parseBooleanInput(
          isAvailable,
          product.isAvailable
        );
      }

      const previousImage = product.image;
      if (req.file) {
        product.image = `uploads/${req.file.filename}`;
      } else if (image !== undefined && String(image).trim()) {
        product.image = String(image).trim();
      }

      await product.save();

      if (req.file && previousImage !== product.image) {
        removeUploadedImageIfOwned(previousImage);
      }

      return res.json({
        message: "แก้ไขข้อมูลสินค้าสำเร็จ",
        product,
      });
    } catch (err) {
      if (req.file) {
        removeUploadedImageIfOwned(`uploads/${req.file.filename}`);
      }
      return next(err);
    }
  }
);

// DELETE /api/products/:id (Admin only)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "รหัสสินค้าไม่ถูกต้อง" });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: "ไม่พบสินค้าที่ต้องการลบ" });
    }

    removeUploadedImageIfOwned(product.image);

    return res.json({
      message: "ลบสินค้าสำเร็จ",
      id: product._id,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
