require("dotenv").config();
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const { seedDatabase } = require("./seedData");

async function main() {
  try {
    await connectDB();
    const result = await seedDatabase({ log: true });
    console.log("[Seed] Done:", result);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("[Seed] Error:", err.message);
    process.exit(1);
  }
}

main();
