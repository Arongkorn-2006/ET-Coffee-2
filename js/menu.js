// 1. ข้อมูลรายการเมนูทั้งหมด 5 ประเภท (ประเภทละ 3 เมนู เพื่อให้แสดงพอดี 1 แถว 3 การ์ด)
const menuData = [
  // --- 1. Coffee ---
  {
    id: 1,
    category: "Coffee",
    name: "เอสเพรสโซ่เย็น (Iced Espresso)",
    description: "เมล็ดกาแฟคั่วเข้มหอมกรุ่น ผสมนมสดและนมข้นสูตรพิเศษ รสชาติเข้มข้นกลมกล่อมสไตล์ไทย",
    price: 65,
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    category: "Coffee",
    name: "อเมริกาโน่น้ำผึ้งมะนาว (Honey Lemon Americano)",
    description: "ช็อตเอสเพรสโซ่คั่วกลาง ผสานความหอมหวานของน้ำผึ้งป่าแท้และน้ำมะนาวคั้นสด สดชื่นตื่นตัว",
    price: 75,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    category: "Coffee",
    name: "คาราเมลมัคคิอาโต้ (Caramel Macchiato)",
    description: "นมสดเนื้อเนียนนุ่มราดด้วยช็อตกาแฟเอสเพรสโซ่และซอสคาราเมลโฮมเมดหอมหวานละมุน",
    price: 80,
    image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80"
  },

  // --- 2. Cocoa ---
  {
    id: 4,
    category: "Cocoa",
    name: "ดาร์กโกโก้เข้มข้น (Signature Dark Cocoa)",
    description: "ผงโกโก้แท้ 100% นำเข้าจากฝรั่งเศส ชงเข้มข้นหวานมันกำลังดี เอาใจคนรักโกโก้ตัวจริง",
    price: 70,
    image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    category: "Cocoa",
    name: "โกโก้มิ้นท์ (Iced Mint Cocoa)",
    description: "ความลงตัวของดาร์กโกโก้รสเข้มและไซรัปเปปเปอร์มิ้นท์เย็นสดชื่น หอมละมุนทุกคำที่ดื่ม",
    price: 75,
    image: "https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    category: "Cocoa",
    name: "โกโก้สตรอว์เบอร์รี (Strawberry Cocoa)",
    description: "ซอสสตรอว์เบอร์รีโฮมเมดเนื้อฉ่ำด้านล่าง ท็อปด้วยนมสดและครีมโกโก้เข้มข้นด้านบน",
    price: 85,
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80"
  },

  // --- 3. Tea ---
  {
    id: 7,
    category: "Tea",
    name: "มัทฉะลาเต้ (Uji Matcha Latte)",
    description: "ผงมัทฉะเกรดพรีเมียมจากเมืองอูจิ ประเทศญี่ปุ่น ตีสดใหม่ผสมนมสดหอมมัน ไม่ขมฝาด",
    price: 85,
    image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    category: "Tea",
    name: "ชาไทยโบราณ (Thai Milk Tea)",
    description: "ใบชาไทยคัดพิเศษต้มสดจนได้กลิ่นหอมเป็นเอกลักษณ์ ชงเข้มข้นหวานมันลงตัว",
    price: 60,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 9,
    category: "Tea",
    name: "ชาพีชเย็น (Iced Peach Tea)",
    description: "ชาเอิร์ลเกรย์หอมกรุ่นผสานน้ำพีชหวานอมเปรี้ยว พร้อมเนื้อพีชชิ้นโตให้ความสดชื่น",
    price: 70,
    image: "https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=600&q=80"
  },

  // --- 4. Bakery ---
  {
    id: 10,
    category: "Bakery",
    name: "ครัวซองต์เนยสดฝรั่งเศส (Butter Croissant)",
    description: "ครัวซองต์อบใหม่กรอบนอกนุ่มใน หอมกลิ่นเนยแท้ AOP จากฝรั่งเศสแบบเต็มคำ",
    price: 75,
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 11,
    category: "Bakery",
    name: "บราวนี่ดาร์กช็อกโกแลต (Fudge Brownie)",
    description: "บราวนี่เนื้อหนึบเข้มข้นด้วยดาร์กช็อกโกแลตแท้ 70% หวานน้อย อร่อยลงตัวเมื่อทานคู่กับกาแฟ",
    price: 65,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 12,
    category: "Bakery",
    name: "ชีสเค้กหน้าไหม้ (Basque Burnt Cheesecake)",
    description: "ชีสเค้กเนื้อเนียนนุ่มละลายในปาก หอมกลิ่นครีมชีสและวานิลลา อบจนผิวด้านบนเป็นสีน้ำตาลสวย",
    price: 95,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80"
  },

  // --- 5. Energy Boosters ---
  {
    id: 13,
    category: "Energy Boosters",
    name: "ยูซุเอสเพรสโซ่โทนิค (Yuzu Espresso Tonic)",
    description: "ส้มยูซุญี่ปุ่นรสเปรี้ยวอมหวานซ่าด้วยโทนิค ท็อปด้วยช็อตเอสเพรสโซ่ ปลุกพลังความสดชื่นทันที",
    price: 90,
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 14,
    category: "Energy Boosters",
    name: "มิกซ์เบอร์รี่สปาร์คกลิ้ง (Mixed Berry Fizz)",
    description: "รวมเบอร์รี่สกัดเข้มข้นอุดมด้วยวิตามินซี ผสมโซดาซ่าเย็นชื่นใจ ช่วยคลายความเหนื่อยล้า",
    price: 75,
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 15,
    category: "Energy Boosters",
    name: "เสาวรสน้ำผึ้งโซดา (Passion Fruit Honey Soda)",
    description: "เสาวรสสดเปรี้ยวจี๊ดจ๊าดตัดกับน้ำผึ้งแท้และโซดาซ่า ช่วยเติมความกระปรี้กระเปร่าระหว่างวัน",
    price: 70,
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=600&q=80"
  }
];

// รายชื่อหมวดหมู่ทั้งหมดตามลำดับ
const categories = ["Coffee", "Cocoa", "Tea", "Bakery", "Energy Boosters"];

// ตัวแปรเก็บข้อมูลรถเข็น
let cart = [];
let pendingOrderAction = null;

// อ้างอิง Element จาก HTML
const menuContainer = document.getElementById("menuContainer");
const categoryTabs = document.getElementById("categoryTabs");
const cartCountEl = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalPriceEl = document.getElementById("cartTotalPrice");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const orderModal = document.getElementById("orderModal");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");
const toastEl = document.getElementById("toast");

// ฟังก์ชันแสดงรายการเมนูแยกตามหมวดหมู่
function renderMenu(selectedCategory = "all") {
  menuContainer.innerHTML = "";

  const categoriesToShow = selectedCategory === "all" 
    ? categories 
    : [selectedCategory];

  categoriesToShow.forEach(category => {
    const items = menuData.filter(item => item.category === category);
    if (items.length === 0) return;

    const section = document.createElement("section");
    section.className = "category-section";

    section.innerHTML = `
      <h3 class="category-title">${category}</h3>
      <div class="menu-grid">
        ${items.map(item => createMenuCardHTML(item)).join("")}
      </div>
    `;

    menuContainer.appendChild(section);
  });
}

// ฟังก์ชันสร้าง HTML ของ Card เมนูแต่ละใบ
function createMenuCardHTML(item) {
  return `
    <article class="menu-card">
      <img src="${item.image}" alt="${item.name}" class="card-image" loading="lazy">
      <div class="card-body">
        <div class="card-header-info">
          <h4 class="menu-name">${item.name}</h4>
          <span class="menu-price">฿${item.price}</span>
        </div>
        <p class="menu-desc">${item.description}</p>
        <div class="card-actions">
          <button class="btn-order" onclick="orderNow(${item.id})">สั่งซื้อ</button>
          <button class="btn-add-cart" onclick="addToCart(${item.id})">เพิ่มลงรถเข็น</button>
        </div>
      </div>
    </article>
  `;
}

// ระบบเลือก Tab หมวดหมู่
categoryTabs.addEventListener("click", (e) => {
  if (!e.target.classList.contains("tab-btn")) return;

  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  e.target.classList.add("active");

  const selectedCategory = e.target.getAttribute("data-category");
  renderMenu(selectedCategory);
});

// ฟังก์ชันปุ่ม "สั่งซื้อ" ทันที
function orderNow(itemId) {
  const item = menuData.find(m => m.id === itemId);
  if (!item) return;

  modalTitle.textContent = "ยืนยันการสั่งซื้อทันที";
  modalMessage.textContent = `คุณต้องการสั่งซื้อ "${item.name}" ราคา ฿${item.price} ใช่หรือไม่?`;
  
  pendingOrderAction = () => {
    showToast(`สั่งซื้อ "${item.name}" สำเร็จ! กำลังเตรียมออเดอร์ครับ`);
  };

  orderModal.classList.add("active");
}

// ฟังก์ชันปุ่ม "เพิ่มลงรถเข็น"
function addToCart(itemId) {
  const item = menuData.find(m => m.id === itemId);
  if (!item) return;

  const existingItem = cart.find(c => c.id === itemId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }

  updateCartUI();
  showToast(`เพิ่ม "${item.name}" ลงรถเข็นแล้ว`);
}

// อัปเดตการแสดงผลของรถเข็น
function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  cartCountEl.textContent = totalQty;
  cartTotalPriceEl.textContent = `฿${totalPrice}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="empty-cart">ยังไม่มีสินค้าในรถเข็น</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>฿${item.price * item.quantity} (฿${item.price} x ${item.quantity})</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

// เพิ่ม-ลดจำนวนสินค้าในรถเข็น
function changeQuantity(itemId, delta) {
  const itemIndex = cart.findIndex(c => c.id === itemId);
  if (itemIndex === -1) return;

  cart[itemIndex].quantity += delta;
  if (cart[itemIndex].quantity <= 0) {
    cart.splice(itemIndex, 1);
  }

  updateCartUI();
}

// เปิด-ปิดแถบรถเข็น
document.getElementById("openCartBtn").addEventListener("click", () => {
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
});

function closeCart() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
}

document.getElementById("closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// สั่งซื้อสินค้าทั้งหมดในรถเข็น
document.getElementById("checkoutCartBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("กรุณาเลือกสินค้าลงรถเข็นก่อนสั่งซื้อ");
    return;
  }

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  modalTitle.textContent = "ยืนยันการสั่งซื้อจากรถเข็น";
  modalMessage.textContent = `ยอดชำระรวมทั้งหมด ฿${totalPrice} ยืนยันการสั่งซื้อหรือไม่?`;

  pendingOrderAction = () => {
    cart = [];
    updateCartUI();
    closeCart();
    showToast("สั่งซื้อสำเร็จ! ขอบคุณที่ใช้บริการครับ");
  };

  orderModal.classList.add("active");
});

// จัดการปุ่มใน Modal
document.getElementById("closeModalBtn").addEventListener("click", () => {
  orderModal.classList.remove("active");
  pendingOrderAction = null;
});

document.getElementById("confirmOrderBtn").addEventListener("click", () => {
  if (pendingOrderAction) {
    pendingOrderAction();
  }
  orderModal.classList.remove("active");
  pendingOrderAction = null;
});

// แสดงข้อความแจ้งเตือนชั่วคราว (Toast)
let toastTimeout;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2500);
}

// เริ่มต้นแสดงเมนูทั้งหมดเมื่อโหลดหน้าเว็บ
renderMenu("all");