const express = require("express");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

function generateOrderCode() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ET-${y}${m}${d}-${suffix}`;
}

// POST /api/orders (Authenticated customer or admin)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { items, customerName, phone, orderType, tableOrAddress, note } =
      req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "กรุณาเลือกสินค้าอย่างน้อย 1 รายการ" });
    }

    // Parse items and validate productId, quantity, and sweetness
    const parsedItems = [];
    const productIdSet = new Set();
    for (const rawItem of items) {
      const productId = rawItem && rawItem.productId;
      const quantity = Number(rawItem && rawItem.quantity);
      const rawSweetness =
        rawItem && rawItem.sweetness !== undefined && rawItem.sweetness !== null
          ? String(rawItem.sweetness).trim()
          : "";

      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        return res
          .status(400)
          .json({ message: "พบข้อมูลรหัสสินค้าไม่ถูกต้องในตะกร้า" });
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return res
          .status(400)
          .json({ message: "จำนวนสินค้าต่อรายการต้องอยู่ระหว่าง 1-99 ชิ้น" });
      }
      if (rawSweetness && !Order.SWEETNESS_LEVELS.includes(rawSweetness)) {
        return res.status(400).json({
          message: "ระดับความหวานไม่ถูกต้อง (รองรับเฉพาะ 0%, 25%, 50%, 100%)",
        });
      }

      const key = String(productId);
      productIdSet.add(key);
      parsedItems.push({ productId: key, quantity, rawSweetness });
    }

    const dbProducts = await Product.find({
      _id: { $in: Array.from(productIdSet) },
    });
    const productById = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    // Aggregate quantities by productId + sweetness (so different sweetness levels stay separate)
    const itemMap = new Map();
    for (const entry of parsedItems) {
      const product = productById.get(entry.productId);
      if (!product) {
        return res
          .status(404)
          .json({ message: "มีสินค้าบางรายการถูกลบออกจากระบบแล้ว" });
      }
      if (!product.isAvailable) {
        return res
          .status(400)
          .json({ message: `ขออภัย "${product.name}" สินค้าหมดชั่วคราว` });
      }

      const isBakery = product.category === "Bakery";
      const sweetness = isBakery ? "" : entry.rawSweetness || "100%";
      const compositeKey = `${entry.productId}__${sweetness}`;
      const existing = itemMap.get(compositeKey);
      const nextQty = (existing ? existing.quantity : 0) + entry.quantity;
      if (nextQty > 99) {
        return res
          .status(400)
          .json({ message: "จำนวนสินค้าต่อรายการต้องอยู่ระหว่าง 1-99 ชิ้น" });
      }
      if (existing) {
        existing.quantity = nextQty;
      } else {
        itemMap.set(compositeKey, {
          product,
          quantity: nextQty,
          sweetness,
        });
      }
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const { product, quantity, sweetness } of itemMap.values()) {
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        sweetness,
        image: product.image,
      });
      totalAmount += product.price * quantity;
    }

    const validOrderType = Order.TYPES.includes(orderType)
      ? orderType
      : "takeaway";

    const order = await Order.create({
      orderCode: generateOrderCode(),
      user: req.user._id,
      customerName:
        customerName && String(customerName).trim()
          ? String(customerName).trim()
          : req.user.name,
      phone:
        phone !== undefined
          ? String(phone).trim()
          : req.user.phone || "",
      orderType: validOrderType,
      tableOrAddress: tableOrAddress ? String(tableOrAddress).trim() : "",
      note: note ? String(note).trim() : "",
      items: orderItems,
      totalAmount,
      status: "pending",
    });

    return res.status(201).json({
      message: "สั่งซื้อสำเร็จ! ร้านกำลังดำเนินการเตรียมออเดอร์ของคุณ",
      order,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/my (Logged-in user's own orders)
router.get("/my", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders (Admin only - all orders)
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== "all") {
      if (!Order.STATUSES.includes(status)) {
        return res.status(400).json({ message: "สถานะที่ค้นหาไม่ถูกต้อง" });
      }
      filter.status = status;
    }

    const [orders, allOrdersForSummary] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email phone")
        .sort({ createdAt: -1 }),
      Order.find({}, "status totalAmount"),
    ]);

    const summary = {
      totalOrders: allOrdersForSummary.length,
      pendingCount: allOrdersForSummary.filter((o) =>
        ["pending", "preparing", "ready"].includes(o.status)
      ).length,
      completedRevenue: allOrdersForSummary
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    };

    return res.json({ orders, summary });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/orders/:id/status (Admin only)
router.patch("/:id/status", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "รหัสคำสั่งซื้อไม่ถูกต้อง" });
    }

    if (!status || !Order.STATUSES.includes(status)) {
      return res.status(400).json({ message: "สถานะคำสั่งซื้อไม่ถูกต้อง" });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate("user", "name email phone");

    if (!order) {
      return res.status(404).json({ message: "ไม่พบคำสั่งซื้อที่ต้องการ" });
    }

    return res.json({
      message: "อัปเดตสถานะคำสั่งซื้อสำเร็จ",
      order,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
