(function () {
  const CART_KEY = "et_coffee_cart_v1";

  const STATUS_LABELS = {
    pending: "รอดำเนินการ",
    preparing: "กำลังเตรียม",
    ready: "พร้อมเสิร์ฟ",
    completed: "สำเร็จ",
    cancelled: "ยกเลิก",
  };

  const ORDER_TYPE_LABELS = {
    takeaway: "รับกลับบ้าน",
    "dine-in": "ทานที่ร้าน",
    delivery: "จัดส่ง",
  };

  let currentUser = null;
  let authLoaded = false;
  const authListeners = [];
  let toastTimer = null;

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    const num = Number(value) || 0;
    return `฿${num.toLocaleString("th-TH")}`;
  }

  function formatDate(iso) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return iso;
    }
  }

  function showToast(message, isError = false) {
    let toastEl = document.getElementById("etGlobalToast");
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "etGlobalToast";
      toastEl.className = "et-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }

    toastEl.textContent = message;
    toastEl.classList.toggle("is-error", Boolean(isError));
    toastEl.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3000);
  }

  async function apiFetch(url, options = {}) {
    const config = {
      credentials: "same-origin",
      ...options,
    };
    const isFormData = config.body instanceof FormData;
    if (config.body && !isFormData && typeof config.body === "object") {
      config.headers = {
        "Content-Type": "application/json",
        ...(config.headers || {}),
      };
      config.body = JSON.stringify(config.body);
    }

    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.message || "เกิดข้อผิดพลาดในการเชื่อมต่อ");
      error.status = res.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  // --- Cart Storage ---
  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCartUI();
  }

  function addToCart(product, quantity = 1) {
    if (!product || !product._id) return;
    if (product.isAvailable === false) {
      showToast("ขออภัย สินค้านี้หมดชั่วคราว", true);
      return;
    }

    const cart = getCart();
    const existing = cart.find((item) => item.productId === product._id);
    if (existing) {
      existing.quantity += quantity;
      existing.price = product.price;
      existing.name = product.name;
      existing.image = product.image;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.image || "menu-image/Coffee-Logo.jpeg",
        quantity,
      });
    }
    saveCart(cart);
    showToast(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`);
  }

  function updateCartQty(productId, delta) {
    const cart = getCart();
    const idx = cart.findIndex((item) => item.productId === productId);
    if (idx === -1) return;
    cart[idx].quantity += delta;
    if (cart[idx].quantity <= 0) {
      cart.splice(idx, 1);
    }
    saveCart(cart);
  }

  function removeFromCart(productId) {
    const cart = getCart().filter((item) => item.productId !== productId);
    saveCart(cart);
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    renderCartUI();
  }

  function getCartTotals() {
    const cart = getCart();
    return {
      totalQty: cart.reduce((sum, item) => sum + (item.quantity || 0), 0),
      totalPrice: cart.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
        0
      ),
    };
  }

  function openCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("cartOverlay");
    if (drawer && overlay) {
      renderCartUI();
      drawer.classList.add("active");
      overlay.classList.add("active");
    }
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("cartOverlay");
    if (drawer && overlay) {
      drawer.classList.remove("active");
      overlay.classList.remove("active");
    }
  }

  function renderCartUI() {
    const { totalQty, totalPrice } = getCartTotals();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(totalQty);
    });

    const totalPriceEl = document.getElementById("cartTotalPrice");
    if (totalPriceEl) {
      totalPriceEl.textContent = formatPrice(totalPrice);
    }

    const cartItemsEl = document.getElementById("cartItems");
    if (!cartItemsEl) return;

    const cart = getCart();
    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="text-center py-5 text-espresso-muted">
          <i class="fa-solid fa-basket-shopping fs-2 mb-2 d-block text-gold"></i>
          <p class="mb-0">ยังไม่มีสินค้าในตะกร้า</p>
        </div>
      `;
      return;
    }

    cartItemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="et-cart-item" data-cart-item-id="${escapeHtml(item.productId)}">
          <img src="${escapeHtml(item.image || "menu-image/Coffee-Logo.jpeg")}" alt="${escapeHtml(item.name)}" class="et-cart-item-img">
          <div class="et-cart-item-info">
            <h4 class="text-truncate">${escapeHtml(item.name)}</h4>
            <div class="et-cart-item-price">${formatPrice(item.price * item.quantity)} <span class="text-espresso-muted fw-normal">(${formatPrice(item.price)} x ${item.quantity})</span></div>
          </div>
          <div class="et-qty-controls">
            <button type="button" class="et-qty-btn" data-qty-action="dec" data-id="${escapeHtml(item.productId)}" aria-label="ลดจำนวน">-</button>
            <span class="px-1 fw-semibold">${item.quantity}</span>
            <button type="button" class="et-qty-btn" data-qty-action="inc" data-id="${escapeHtml(item.productId)}" aria-label="เพิ่มจำนวน">+</button>
            <button type="button" class="et-remove-btn" data-qty-action="remove" data-id="${escapeHtml(item.productId)}" aria-label="ลบสินค้า">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function setupCartDrawer() {
    const cartItemsEl = document.getElementById("cartItems");
    if (cartItemsEl) {
      cartItemsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-qty-action]");
        if (!btn) return;
        const id = btn.getAttribute("data-id");
        const action = btn.getAttribute("data-qty-action");
        if (action === "inc") updateCartQty(id, 1);
        if (action === "dec") updateCartQty(id, -1);
        if (action === "remove") removeFromCart(id);
      });
    }

    document.querySelectorAll("[data-open-cart]").forEach((btn) => {
      btn.addEventListener("click", openCartDrawer);
    });

    const closeBtn = document.getElementById("closeCartBtn");
    const overlay = document.getElementById("cartOverlay");
    if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
    if (overlay) overlay.addEventListener("click", closeCartDrawer);

    const checkoutForm = document.getElementById("cartCheckoutForm");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const cart = getCart();
        if (cart.length === 0) {
          showToast("กรุณาเลือกสินค้าลงตะกร้าก่อนสั่งซื้อ", true);
          return;
        }

        if (!currentUser) {
          showToast("กรุณาเข้าสู่ระบบก่อนยืนยันคำสั่งซื้อ", true);
          const next = encodeURIComponent(window.location.pathname + window.location.search);
          setTimeout(() => {
            window.location.href = `/login.html?redirect=${next}`;
          }, 700);
          return;
        }

        const customerName = document.getElementById("checkoutCustomerName")?.value.trim();
        const phone = document.getElementById("checkoutPhone")?.value.trim();
        const orderType = document.getElementById("checkoutOrderType")?.value || "takeaway";
        const tableOrAddress = document.getElementById("checkoutLocation")?.value.trim();
        const note = document.getElementById("checkoutNote")?.value.trim();
        const submitBtn = document.getElementById("checkoutSubmitBtn");

        if (submitBtn) submitBtn.disabled = true;
        try {
          const data = await apiFetch("/api/orders", {
            method: "POST",
            body: {
              items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
              customerName: customerName || currentUser.name,
              phone: phone || currentUser.phone || "",
              orderType,
              tableOrAddress: tableOrAddress || "",
              note: note || "",
            },
          });

          clearCart();
          closeCartDrawer();
          checkoutForm.reset();
          prefillCheckoutFields();
          showOrderSuccessModal(data.order);
        } catch (err) {
          showToast(err.message || "สั่งซื้อไม่สำเร็จ", true);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }

    renderCartUI();
  }

  function prefillCheckoutFields() {
    if (!currentUser) return;
    const nameInput = document.getElementById("checkoutCustomerName");
    const phoneInput = document.getElementById("checkoutPhone");
    if (nameInput && !nameInput.value) nameInput.value = currentUser.name || "";
    if (phoneInput && !phoneInput.value) phoneInput.value = currentUser.phone || "";
  }

  function showOrderSuccessModal(order) {
    const modalEl = document.getElementById("orderSuccessModal");
    if (!modalEl || typeof bootstrap === "undefined") {
      showToast(`สั่งซื้อสำเร็จ (${order.orderCode})`);
      return;
    }
    const codeEl = document.getElementById("successOrderCode");
    const totalEl = document.getElementById("successOrderTotal");
    if (codeEl) codeEl.textContent = order.orderCode;
    if (totalEl) totalEl.textContent = formatPrice(order.totalAmount);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  // --- Auth & Navbar ---
  function renderNavbarAuth() {
    const authSlot = document.getElementById("navAuthSlot");
    const ordersNavEl = document.getElementById("navOrdersLink");
    const adminNavEl = document.getElementById("navAdminLink");

    if (ordersNavEl) {
      ordersNavEl.classList.toggle("d-none", !currentUser);
    }
    if (adminNavEl) {
      adminNavEl.classList.toggle("d-none", !currentUser || currentUser.role !== "admin");
    }

    if (!authSlot) return;

    if (!currentUser) {
      authSlot.innerHTML = `
        <a href="/login.html" class="btn-outline-espresso py-1 px-3" style="font-size: 0.88rem;">
          <i class="fa-regular fa-user"></i> เข้าสู่ระบบ
        </a>
      `;
      return;
    }

    authSlot.innerHTML = `
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <span class="nav-user-pill">
          <i class="fa-solid fa-circle-user text-gold"></i>
          <span>${escapeHtml(currentUser.name)}</span>
        </span>
        <button type="button" id="globalLogoutBtn" class="btn-cream py-1 px-3" style="font-size: 0.84rem;">
          ออกจากระบบ
        </button>
      </div>
    `;

    const logoutBtn = document.getElementById("globalLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        try {
          await apiFetch("/api/auth/logout", { method: "POST" });
          currentUser = null;
          showToast("ออกจากระบบเรียบร้อยแล้ว");
          setTimeout(() => {
            window.location.href = "/index.html";
          }, 400);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }
  }

  async function initAuth() {
    try {
      const data = await apiFetch("/api/auth/me");
      currentUser = data.user || null;
    } catch {
      currentUser = null;
    }
    authLoaded = true;
    renderNavbarAuth();
    prefillCheckoutFields();
    while (authListeners.length > 0) {
      const cb = authListeners.shift();
      try {
        cb(currentUser);
      } catch {
        // ignore listener failure
      }
    }
    return currentUser;
  }

  function onAuthReady(callback) {
    if (authLoaded) {
      callback(currentUser);
    } else {
      authListeners.push(callback);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupCartDrawer();
    initAuth();
  });

  window.ETCoffee = {
    STATUS_LABELS,
    ORDER_TYPE_LABELS,
    escapeHtml,
    formatPrice,
    formatDate,
    showToast,
    apiFetch,
    getCart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    openCartDrawer,
    closeCartDrawer,
    onAuthReady,
    getCurrentUser: () => currentUser,
  };
})();
