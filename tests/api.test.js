const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { createApp } = require("../server");
const { validateMongoUri } = require("../config/db");
const { seedDatabase } = require("../seed/seedData");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

let mongoServer;
let app;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await seedDatabase({ log: false });
  app = createApp();
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

test("MongoDB collections are explicitly named user, product, order", () => {
  assert.equal(User.collection.name, "user");
  assert.equal(Product.collection.name, "product");
  assert.equal(Order.collection.name, "order");
});

test("validateMongoUri rejects missing or placeholder Atlas URI", () => {
  assert.throws(() => validateMongoUri(""), /MONGODB_URI/);
  assert.throws(
    () =>
      validateMongoUri(
        "mongodb+srv://<username>:<password>@<cluster>.mongodb.net/et_coffee"
      ),
    /ตัวอย่าง/
  );
  assert.doesNotThrow(() =>
    validateMongoUri("mongodb+srv://user:pass@cluster0.mongodb.net/et_coffee")
  );
});

test("Seeded initial 27 products and demo users", async () => {
  const res = await request(app).get("/api/products");
  assert.equal(res.status, 200);
  assert.equal(res.body.products.length, 27);
  assert.equal(res.body.categories.length, 5);
});

test("Register, login, and role-based access control work properly", async () => {
  const customerAgent = request.agent(app);

  // Register new customer (attempting role injection must be ignored)
  const regRes = await customerAgent.post("/api/auth/register").send({
    name: "Test Customer",
    email: "testuser@etcoffee.com",
    password: "password123",
    phone: "0899999999",
    role: "admin",
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.body.user.role, "customer");
  assert.equal(regRes.body.user.password, undefined);

  // /me returns current user
  const meRes = await customerAgent.get("/api/auth/me");
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.email, "testuser@etcoffee.com");

  // Customer cannot create product (403)
  const forbiddenRes = await customerAgent.post("/api/products").send({
    name: "Forbidden Coffee",
    category: "Coffee",
    price: 99,
  });
  assert.equal(forbiddenRes.status, 403);
});

test("Admin can create (with image upload), update, and delete a product", async () => {
  const adminAgent = request.agent(app);

  const loginRes = await adminAgent.post("/api/auth/login").send({
    email: "admin@etcoffee.com",
    password: "admin123",
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.body.user.role, "admin");

  // Tiny valid 1x1 PNG buffer
  const pngBuffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64"
  );

  // Create with multipart image upload
  const createRes = await adminAgent
    .post("/api/products")
    .field("name", "โคลด์บรูว์พิเศษ")
    .field("category", "Coffee")
    .field("description", "สกัดเย็น 18 ชั่วโมง")
    .field("price", "95")
    .field("isAvailable", "true")
    .attach("imageFile", pngBuffer, "test-coffee.png");

  assert.equal(createRes.status, 201);
  const createdId = createRes.body.product._id;
  const uploadedRelPath = createRes.body.product.image;
  assert.ok(uploadedRelPath.startsWith("uploads/"));
  const uploadedAbsPath = path.join(__dirname, "../public", uploadedRelPath);
  assert.ok(fs.existsSync(uploadedAbsPath));

  // Update
  const updateRes = await adminAgent.put(`/api/products/${createdId}`).send({
    name: "โคลด์บรูว์ยูซุ",
    price: 110,
    isAvailable: false,
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.product.name, "โคลด์บรูว์ยูซุ");
  assert.equal(updateRes.body.product.price, 110);
  assert.equal(updateRes.body.product.isAvailable, false);

  // Delete also cleans up uploaded image
  const deleteRes = await adminAgent.delete(`/api/products/${createdId}`);
  assert.equal(deleteRes.status, 200);
  assert.equal(fs.existsSync(uploadedAbsPath), false);

  const getDeleted = await request(app).get(`/api/products/${createdId}`);
  assert.equal(getDeleted.status, 404);

  const invalidIdRes = await request(app).get("/api/products/not-an-object-id");
  assert.equal(invalidIdRes.status, 400);
});

test("Customer can place an order, unavailable items are blocked, and Admin updates status", async () => {
  const customerAgent = request.agent(app);
  const adminAgent = request.agent(app);

  await customerAgent.post("/api/auth/login").send({
    email: "customer@etcoffee.com",
    password: "customer123",
  });

  await adminAgent.post("/api/auth/login").send({
    email: "admin@etcoffee.com",
    password: "admin123",
  });

  const productsRes = await request(app).get("/api/products");
  const p1 = productsRes.body.products[0];
  const p2 = productsRes.body.products[1];

  // Place order
  const orderRes = await customerAgent.post("/api/orders").send({
    items: [
      { productId: p1._id, quantity: 2 },
      { productId: p2._id, quantity: 1 },
    ],
    customerName: "โต๊ะ A3",
    orderType: "dine-in",
    tableOrAddress: "A3",
    note: "หวานน้อย",
  });

  assert.equal(orderRes.status, 201);
  const expectedTotal = p1.price * 2 + p2.price * 1;
  assert.equal(orderRes.body.order.totalAmount, expectedTotal);
  assert.equal(orderRes.body.order.status, "pending");

  // Customer sees own order
  const myOrdersRes = await customerAgent.get("/api/orders/my");
  assert.equal(myOrdersRes.status, 200);
  assert.ok(
    myOrdersRes.body.orders.some((o) => o._id === orderRes.body.order._id)
  );

  // Admin updates order status
  const patchRes = await adminAgent
    .patch(`/api/orders/${orderRes.body.order._id}/status`)
    .send({ status: "preparing" });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.order.status, "preparing");

  // Mark p2 unavailable -> ordering it must fail with 400
  await adminAgent.put(`/api/products/${p2._id}`).send({ isAvailable: false });
  const failOrderRes = await customerAgent.post("/api/orders").send({
    items: [{ productId: p2._id, quantity: 1 }],
    customerName: "โต๊ะ A4",
  });
  assert.equal(failOrderRes.status, 400);

  // Restore p2 availability for subsequent tests
  await adminAgent.put(`/api/products/${p2._id}`).send({ isAvailable: true });
});

test("Health check, API 404, product filtering, and auth edge cases", async () => {
  const healthRes = await request(app).get("/api/health");
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.ok, true);
  assert.equal(healthRes.body.database, "connected");

  const notFoundRes = await request(app).get("/api/does-not-exist");
  assert.equal(notFoundRes.status, 404);

  const coffeeRes = await request(app).get("/api/products?category=Coffee");
  assert.equal(coffeeRes.status, 200);
  assert.ok(coffeeRes.body.products.length > 0);
  assert.ok(coffeeRes.body.products.every((p) => p.category === "Coffee"));

  const searchRes = await request(app).get(
    `/api/products?search=${encodeURIComponent("มัทฉะ")}`
  );
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.body.products.length >= 1);

  // Duplicate email -> 409
  const dupRes = await request(app).post("/api/auth/register").send({
    name: "Dup User",
    email: "customer@etcoffee.com",
    password: "password123",
  });
  assert.equal(dupRes.status, 409);

  // Wrong password -> 401
  const wrongPwRes = await request(app).post("/api/auth/login").send({
    email: "customer@etcoffee.com",
    password: "wrong-password",
  });
  assert.equal(wrongPwRes.status, 401);

  // Unauthenticated access to protected order routes -> 401
  const unauthMyRes = await request(app).get("/api/orders/my");
  assert.equal(unauthMyRes.status, 401);
  const unauthCreateRes = await request(app).post("/api/orders").send({
    items: [],
  });
  assert.equal(unauthCreateRes.status, 401);

  // Customer cannot list all orders or update order status -> 403
  const customerAgent = request.agent(app);
  await customerAgent.post("/api/auth/login").send({
    email: "customer@etcoffee.com",
    password: "customer123",
  });
  const custAllOrdersRes = await customerAgent.get("/api/orders");
  assert.equal(custAllOrdersRes.status, 403);
  const custPatchRes = await customerAgent
    .patch("/api/orders/507f1f77bcf86cd799439011/status")
    .send({ status: "completed" });
  assert.equal(custPatchRes.status, 403);

  // Logout clears session
  const logoutRes = await customerAgent.post("/api/auth/logout");
  assert.equal(logoutRes.status, 200);
  const afterLogoutMe = await customerAgent.get("/api/auth/me");
  assert.equal(afterLogoutMe.body.user, null);
});

test("Sweetness levels (0%, 25%, 50%, 100%) are validated, kept separate per item, and normalized for Bakery", async () => {
  assert.deepEqual(Order.SWEETNESS_LEVELS, ["0%", "25%", "50%", "100%"]);

  const customerAgent = request.agent(app);
  await customerAgent.post("/api/auth/login").send({
    email: "customer@etcoffee.com",
    password: "customer123",
  });

  const productsRes = await request(app).get("/api/products");
  const drink = productsRes.body.products.find((p) => p.category === "Coffee");
  const bakery = productsRes.body.products.find((p) => p.category === "Bakery");
  assert.ok(drink && bakery);

  // Same drink with 0%, 25%, 50%, and default (100%) + bakery item
  const res = await customerAgent.post("/api/orders").send({
    items: [
      { productId: drink._id, quantity: 1, sweetness: "0%" },
      { productId: drink._id, quantity: 1, sweetness: "25%" },
      { productId: drink._id, quantity: 2, sweetness: "50%" },
      { productId: drink._id, quantity: 1, sweetness: "50%" }, // merges with previous 50% -> 3
      { productId: drink._id, quantity: 1 }, // omitted -> defaults to 100%
      { productId: bakery._id, quantity: 1, sweetness: "50%" }, // Bakery -> normalized to ""
    ],
    customerName: "ทดสอบความหวาน",
  });

  assert.equal(res.status, 201);
  const items = res.body.order.items;
  assert.equal(items.length, 5);

  const bySweet = new Map(
    items
      .filter((i) => i.product === drink._id)
      .map((i) => [i.sweetness, i.quantity])
  );
  assert.equal(bySweet.get("0%"), 1);
  assert.equal(bySweet.get("25%"), 1);
  assert.equal(bySweet.get("50%"), 3);
  assert.equal(bySweet.get("100%"), 1);

  const bakeryItem = items.find((i) => i.product === bakery._id);
  assert.equal(bakeryItem.sweetness, "");
  assert.equal(res.body.order.totalAmount, drink.price * 6 + bakery.price);

  // Invalid sweetness -> 400
  const invalidSweetRes = await customerAgent.post("/api/orders").send({
    items: [{ productId: drink._id, quantity: 1, sweetness: "75%" }],
  });
  assert.equal(invalidSweetRes.status, 400);

  // Duplicate same productId + sweetness exceeding 99 -> 400
  const overQtyRes = await customerAgent.post("/api/orders").send({
    items: [
      { productId: drink._id, quantity: 60, sweetness: "50%" },
      { productId: drink._id, quantity: 50, sweetness: "50%" },
    ],
  });
  assert.equal(overQtyRes.status, 400);
});
