const mongoose = require("mongoose");

function validateMongoUri(uri) {
  if (!uri || typeof uri !== "string" || !uri.trim()) {
    throw new Error(
      "ไม่พบค่า MONGODB_URI ในไฟล์ .env กรุณาใส่ Connection String ของ MongoDB Atlas ก่อนเริ่มใช้งาน"
    );
  }

  if (
    uri.includes("<username>") ||
    uri.includes("<password>") ||
    uri.includes("<cluster>")
  ) {
    throw new Error(
      "MONGODB_URI ในไฟล์ .env ยังเป็นค่าตัวอย่าง (<username>/<password>/<cluster>) กรุณาแก้ไขเป็น Connection String ของ MongoDB Atlas จริงก่อนรันเซิร์ฟเวอร์"
    );
  }
}

async function connectDB(uri = process.env.MONGODB_URI) {
  validateMongoUri(uri);

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

module.exports = { connectDB, validateMongoUri };
