const mongoose = require("mongoose");

const ORDER_STATUSES = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

const ORDER_TYPES = ["takeaway", "dine-in", "delivery"];

const SWEETNESS_LEVELS = ["0%", "25%", "50%", "100%"];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "จำนวนสินค้าต้องอย่างน้อย 1 ชิ้น"],
    },
    sweetness: {
      type: String,
      enum: {
        values: ["", ...SWEETNESS_LEVELS],
        message: "ระดับความหวานไม่ถูกต้อง (รองรับเฉพาะ 0%, 25%, 50%, 100%)",
      },
      default: "",
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, "กรุณาระบุชื่อผู้รับสินค้า"],
      trim: true,
      maxlength: 100,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30,
    },
    orderType: {
      type: String,
      enum: {
        values: ORDER_TYPES,
        message: "รูปแบบการรับสินค้าไม่ถูกต้อง",
      },
      default: "takeaway",
    },
    tableOrAddress: {
      type: String,
      trim: true,
      default: "",
      maxlength: 250,
    },
    note: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "ต้องมีสินค้าอย่างน้อย 1 รายการในคำสั่งซื้อ",
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: {
        values: ORDER_STATUSES,
        message: "สถานะคำสั่งซื้อไม่ถูกต้อง",
      },
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Order = mongoose.model("Order", orderSchema, "order");
Order.STATUSES = ORDER_STATUSES;
Order.TYPES = ORDER_TYPES;
Order.SWEETNESS_LEVELS = SWEETNESS_LEVELS;

module.exports = Order;
