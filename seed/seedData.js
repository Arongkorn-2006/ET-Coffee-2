const User = require("../models/User");
const Product = require("../models/Product");

const INITIAL_PRODUCTS = [
  // --- 1. Coffee ---
  {
    legacyId: 1,
    category: "Coffee",
    name: "อเมริกาโน่เย็น",
    description: "อเมริกาโน่คั่วเข้มดับเบิ้ลช็อต",
    price: 65,
    image: "menu-image/Americano-1.jpeg",
  },
  {
    legacyId: 2,
    category: "Coffee",
    name: "เอสเพรสโซ่เย็น",
    description: "เอสเพรสโซ่สูตรพิเศษ 3 ช็อต สำหรับสายโต้รุ่งโดยเฉพาะ",
    price: 75,
    image: "menu-image/Espresso-1.jpeg",
  },
  {
    legacyId: 3,
    category: "Coffee",
    name: "ลาเต้เย็น",
    description: "นุ่มละมุน ดื่มง่าย",
    price: 75,
    image: "menu-image/Latte-1.jpeg",
  },
  {
    legacyId: 4,
    category: "Coffee",
    name: "คาปูชิโน่เย็น",
    description: "เข้มข้นกว่าลาเต้เล็กน้อย",
    price: 75,
    image: "menu-image/Cappuccino-1.jpeg",
  },
  {
    legacyId: 5,
    category: "Coffee",
    name: "มอคค่าเย็น",
    description: "ช็อตเอสเพรสโซ่ผสานดาร์กโกโก้",
    price: 75,
    image: "menu-image/Mocha-1.jpeg",
  },
  {
    legacyId: 6,
    category: "Coffee",
    name: "อเมริกาโน่น้ำส้ม",
    description: "เปรี้ยวหวานตัดขม แก้ง่วงช่วงบ่าย",
    price: 75,
    image: "menu-image/Americano-Orange.jpeg",
  },

  // --- 2. Cocoa ---
  {
    legacyId: 7,
    category: "Cocoa",
    name: "โกโก้เย็น",
    description: "หวานมันกำลังดี เติมพลังก่อนเข้าเลคเชอร์",
    price: 70,
    image: "menu-image/Cacoa-1.jpeg",
  },
  {
    legacyId: 8,
    category: "Cocoa",
    name: "ดาร์กโกโก้ 85%",
    description: "สำหรับคนไม่อยากพึ่งคาเฟอีน",
    price: 75,
    image: "menu-image/DarkCocoa-1.jpeg",
  },
  {
    legacyId: 9,
    category: "Cocoa",
    name: "โกโก้หนืด",
    description: "ซอสโกโก้เข้มข้นทะลักแก้ว",
    price: 85,
    image: "menu-image/ThickViscousCocoa-1.jpeg",
  },
  {
    legacyId: 10,
    category: "Cocoa",
    name: "มิ้นต์ช็อกโกแลต",
    description: "ความเข้มข้นตัดกับความสดชื่น",
    price: 85,
    image: "menu-image/MintChocolate-1.jpeg",
  },
  {
    legacyId: 11,
    category: "Cocoa",
    name: "โกโก้ปั่นวิปครีม",
    description: "วิปครีมเนื้อนุ่มฟู",
    price: 85,
    image: "menu-image/WhippedCream-1.jpeg",
  },
  {
    legacyId: 12,
    category: "Cocoa",
    name: "โกโก้สตรอว์เบอร์รี",
    description: "ซอสสตรอว์เบอร์รีรสเปรี้ยวอมหวานตัดกับความขมอย่างลงตัว",
    price: 85,
    image: "menu-image/StrawberryCocoa-1.jpeg",
  },

  // --- 3. Tea ---
  {
    legacyId: 13,
    category: "Tea",
    name: "ชาไทย",
    description: "ชาไทยสูตรเข้มข้น หอมกลิ่นใบชาแท้",
    price: 85,
    image: "menu-image/ThaiTea.jpeg",
  },
  {
    legacyId: 14,
    category: "Tea",
    name: "นมมัทฉะ",
    description: "มัทฉะแท้ผสานนมสดละมุน",
    price: 60,
    image: "menu-image/MatchaMilk.jpeg",
  },
  {
    legacyId: 15,
    category: "Tea",
    name: "มัทฉะลาเต้",
    description: "มัทฉะเกรดพรีเมียม ชงสดแก้วต่อแก้ว",
    price: 70,
    image: "menu-image/MatchaLatte.jpeg",
  },
  {
    legacyId: 16,
    category: "Tea",
    name: "ชามะนาว",
    description: "เปรี้ยวสดชื่น ปลุกความกระปรี้กระเปร่า",
    price: 70,
    image: "menu-image/LemonTea.jpeg",
  },
  {
    legacyId: 17,
    category: "Tea",
    name: "ชาพีชเย็น",
    description: "ชาดำหอมกลิ่นพีช ดื่มง่ายสบายคอ",
    price: 70,
    image: "menu-image/PeachTea.jpeg",
  },
  {
    legacyId: 18,
    category: "Tea",
    name: "ชาโฮจิฉะลาเต้",
    description: "ชาเขียวคั่วหอมกรุ่น รสชาตินุ่มลึก",
    price: 70,
    image: "menu-image/HojichaLatte.jpeg",
  },

  // --- 4. Bakery ---
  {
    legacyId: 19,
    category: "Bakery",
    name: "ซอฟต์คุกกี้ช็อกโกแลตชิพ",
    description: "เนื้อนุ่มหนึบ เสิร์ฟในซองกระดาษหยิบทานมือเดียวได้สะดวก",
    price: 75,
    image: "menu-image/SoftCookie.jpeg",
  },
  {
    legacyId: 20,
    category: "Bakery",
    name: "บราวนี่ดาร์กช็อกโกแลต",
    description: "เนื้อหนึบเข้มข้น ห่อกระดาษให้ไม่เลอะนิ้ว",
    price: 65,
    image: "menu-image/Brownie.jpeg",
  },
  {
    legacyId: 21,
    category: "Bakery",
    name: "เค้กกล้วยหอม",
    description: "เนื้อนุ่มฟู หอมกล้วยสุกและเนยสด อบใหม่ทุกเช้า",
    price: 95,
    image: "menu-image/BananaCake.jpeg",
  },
  {
    legacyId: 22,
    category: "Bakery",
    name: "มัฟฟินบลูเบอร์รี",
    description: "เนื้อเค้กฉ่ำเนยสอดไส้บลูเบอร์รีเต็มคำ",
    price: 95,
    image: "menu-image/BlueberryMuffin.jpeg",
  },
  {
    legacyId: 23,
    category: "Bakery",
    name: "มินิครัวซองต์เนยสด",
    description: "อบกรอบนอกนุ่มใน ปรับขนาดให้พอดีคำ",
    price: 95,
    image: "menu-image/MiniCroissants.jpeg",
  },
  {
    legacyId: 24,
    category: "Bakery",
    name: "แซนด์วิชแฮมชีส",
    description: "เมนูรองท้อง พร้อมลุยต่อยาวๆ",
    price: 95,
    image: "menu-image/HamCheeseSandwich.jpeg",
  },

  // --- 5. Energy Boosters ---
  {
    legacyId: 25,
    category: "Energy Boosters",
    name: "Yuzu Espresso Tonic",
    description: "เอสเพรสโซ่ช็อตผสานยูซุและโทนิค ซ่าสดชื่นตื่นเต็มตา",
    price: 90,
    image: "menu-image/YuzuEspressoTonic.jpeg",
  },
  {
    legacyId: 26,
    category: "Energy Boosters",
    name: "Honey Lemon Soda",
    description: "น้ำผึ้งมะนาวโซดา เปรี้ยวซ่าชื่นใจแก้ล้า",
    price: 75,
    image: "menu-image/HoneyLemonSoda.jpeg",
  },
  {
    legacyId: 27,
    category: "Energy Boosters",
    name: "Mixed Berry Energy Fizz",
    description: "มิกซ์เบอร์รีโซดา เติมความสดชื่นแบบไม่พึ่งกาแฟ",
    price: 70,
    image: "menu-image/MixedBerryEnergyFizz.jpeg",
  },
];

async function seedDatabase({ log = true } = {}) {
  const productCount = await Product.countDocuments();
  let insertedProducts = 0;

  if (productCount === 0) {
    await Product.insertMany(INITIAL_PRODUCTS);
    insertedProducts = INITIAL_PRODUCTS.length;
    if (log) {
      console.log(`[Seed] Added ${insertedProducts} initial products to MongoDB.`);
    }
  }

  let createdAdmin = false;
  const adminEmail = "admin@etcoffee.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "ET Coffee Admin",
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || "admin123",
      phone: "02-256-9643",
      role: "admin",
    });
    createdAdmin = true;
    if (log) {
      console.log(`[Seed] Created default admin account: ${adminEmail}`);
    }
  }

  let createdCustomer = false;
  const customerEmail = "customer@etcoffee.com";
  const existingCustomer = await User.findOne({ email: customerEmail });
  if (!existingCustomer) {
    await User.create({
      name: "ก้อง (ลูกค้าตัวอย่าง)",
      email: customerEmail,
      password: process.env.SEED_CUSTOMER_PASSWORD || "customer123",
      phone: "081-234-5678",
      role: "customer",
    });
    createdCustomer = true;
    if (log) {
      console.log(`[Seed] Created default customer account: ${customerEmail}`);
    }
  }

  return { insertedProducts, createdAdmin, createdCustomer };
}

module.exports = { INITIAL_PRODUCTS, seedDatabase };
