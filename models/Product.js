const mongoose = require("mongoose");

const PRODUCT_CATEGORIES = [
  "Coffee",
  "Cocoa",
  "Tea",
  "Bakery",
  "Energy Boosters",
];

const productSchema = new mongoose.Schema(
  {
    legacyId: {
      type: Number,
      index: true,
    },
    name: {
      type: String,
      required: [true, "กรุณากรอกชื่อสินค้า"],
      trim: true,
      maxlength: [120, "ชื่อสินค้าต้องไม่เกิน 120 ตัวอักษร"],
    },
    category: {
      type: String,
      required: [true, "กรุณาเลือกหมวดหมู่สินค้า"],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: "หมวดหมู่สินค้าไม่ถูกต้อง",
      },
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "คำอธิบายต้องไม่เกิน 500 ตัวอักษร"],
    },
    price: {
      type: Number,
      required: [true, "กรุณาระบุราคาสินค้า"],
      min: [0, "ราคาสินค้าต้องไม่น้อยกว่า 0"],
    },
    image: {
      type: String,
      trim: true,
      default: "menu-image/Coffee-Logo.jpeg",
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Product = mongoose.model("Product", productSchema, "product");
Product.CATEGORIES = PRODUCT_CATEGORIES;

module.exports = Product;
