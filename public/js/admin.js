(function () {
  let products = [];
  let orders = [];
  let pendingDeleteId = null;

  const accessDeniedEl = document.getElementById("adminAccessDenied");
  const dashboardContentEl = document.getElementById("adminDashboardContent");

  const productsPanel = document.getElementById("adminProductsPanel");
  const ordersPanel = document.getElementById("adminOrdersPanel");
  const tabProductsBtn = document.getElementById("adminTabProductsBtn");
  const tabOrdersBtn = document.getElementById("adminTabOrdersBtn");

  const productsTbody = document.getElementById("adminProductsTableBody");
  const ordersTbody = document.getElementById("adminOrdersTableBody");

  const productForm = document.getElementById("productForm");
  const productFormModalEl = document.getElementById("productFormModal");
  const deleteConfirmModalEl = document.getElementById("deleteConfirmModal");

  const imageFileInput = document.getElementById("productImageFileField");
  const imagePathInput = document.getElementById("productImagePathField");
  const imagePreviewEl = document.getElementById("productImagePreview");

  function switchAdminTab(tab) {
    const isProducts = tab === "products";
    productsPanel.classList.toggle("d-none", !isProducts);
    ordersPanel.classList.toggle("d-none", isProducts);

    tabProductsBtn.className = isProducts ? "btn-gold" : "btn-cream";
    tabOrdersBtn.className = !isProducts ? "btn-gold" : "btn-cream";
  }

  tabProductsBtn?.addEventListener("click", () => switchAdminTab("products"));
  tabOrdersBtn?.addEventListener("click", () => switchAdminTab("orders"));

  function updateProductStats() {
    const totalEl = document.getElementById("statTotalProducts");
    const availEl = document.getElementById("statAvailableProducts");
    if (totalEl) totalEl.textContent = String(products.length);
    if (availEl) {
      availEl.textContent = String(
        products.filter((p) => p.isAvailable !== false).length
      );
    }
  }

  function renderProductsTable() {
    const { escapeHtml, formatPrice } = window.ETCoffee;
    if (!productsTbody) return;

    const search = (document.getElementById("adminProductSearch")?.value || "")
      .trim()
      .toLowerCase();
    const cat =
      document.getElementById("adminProductCategoryFilter")?.value || "all";

    const filtered = products.filter((p) => {
      const matchCat = cat === "all" || p.category === cat;
      const matchSearch =
        !search ||
        (p.name || "").toLowerCase().includes(search) ||
        (p.description || "").toLowerCase().includes(search);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      productsTbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-espresso-muted">ไม่พบสินค้าที่ตรงกับเงื่อนไข</td>
        </tr>
      `;
      return;
    }

    productsTbody.innerHTML = filtered
      .map((item) => {
        const isAvail = item.isAvailable !== false;
        const imgSrc = item.image || "menu-image/Coffee-Logo.jpeg";
        return `
          <tr>
            <td>
              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name)}" class="admin-thumb">
            </td>
            <td>
              <div class="fw-semibold">${escapeHtml(item.name)}</div>
              <div class="small text-espresso-muted text-truncate" style="max-width: 220px;">${escapeHtml(item.description || "-")}</div>
            </td>
            <td>
              <span class="status-badge status-pending">${escapeHtml(item.category)}</span>
            </td>
            <td class="fw-bold text-gold">${formatPrice(item.price)}</td>
            <td>
              <button type="button" class="status-badge ${isAvail ? "status-preparing" : "status-cancelled"} border-1 bg-transparent" style="cursor:pointer;" data-toggle-avail="${escapeHtml(item._id)}" title="คลิกเพื่อสลับสถานะ">
                ${isAvail ? "พร้อมขาย" : "สินค้าหมด"}
              </button>
            </td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn-cream py-1 px-2 me-1" style="font-size: 0.82rem;" data-edit-product="${escapeHtml(item._id)}">
                <i class="fa-regular fa-pen-to-square"></i> แก้ไข
              </button>
              <button type="button" class="btn-outline-espresso py-1 px-2" style="font-size: 0.82rem;" data-delete-product="${escapeHtml(item._id)}">
                <i class="fa-regular fa-trash-can"></i> ลบ
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  async function loadProducts() {
    try {
      const data = await window.ETCoffee.apiFetch("/api/products");
      products = Array.isArray(data.products) ? data.products : [];
      updateProductStats();
      renderProductsTable();
    } catch (err) {
      window.ETCoffee.showToast(err.message || "โหลดรายการสินค้าไม่สำเร็จ", true);
    }
  }

  async function loadOrders() {
    const {
      apiFetch,
      escapeHtml,
      formatPrice,
      formatDate,
      ORDER_TYPE_LABELS,
      STATUS_LABELS,
    } = window.ETCoffee;

    const statusFilter =
      document.getElementById("adminOrderStatusFilter")?.value || "all";

    try {
      const query =
        statusFilter !== "all"
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";
      const data = await apiFetch(`/api/orders${query}`);
      orders = Array.isArray(data.orders) ? data.orders : [];

      if (data.summary) {
        const pendingEl = document.getElementById("statPendingOrders");
        const revEl = document.getElementById("statTotalRevenue");
        if (pendingEl) pendingEl.textContent = String(data.summary.pendingCount || 0);
        if (revEl) revEl.textContent = formatPrice(data.summary.completedRevenue || 0);
      }

      if (!ordersTbody) return;
      if (orders.length === 0) {
        ordersTbody.innerHTML = `
          <tr>
            <td colspan="5" class="text-center py-4 text-espresso-muted">ยังไม่มีคำสั่งซื้อในสถานะนี้</td>
          </tr>
        `;
        return;
      }

      ordersTbody.innerHTML = orders
        .map((order) => {
          const itemsSummary = (order.items || [])
            .map((it) => {
              const sweetTag = it.sweetness
                ? `<span class="sweetness-badge">หวาน ${escapeHtml(it.sweetness)}</span>`
                : "";
              return `${escapeHtml(it.name)}${sweetTag} x${it.quantity}`;
            })
            .join("<br>");
          const typeLabel = ORDER_TYPE_LABELS[order.orderType] || order.orderType;
          const userEmail = order.user?.email ? ` (${escapeHtml(order.user.email)})` : "";

          return `
            <tr>
              <td>
                <div class="fw-bold" style="font-family: var(--font-display);">${escapeHtml(order.orderCode)}</div>
                <div class="small text-espresso-muted">${escapeHtml(formatDate(order.createdAt))}</div>
              </td>
              <td>
                <div class="fw-semibold">${escapeHtml(order.customerName)}</div>
                <div class="small text-espresso-muted">${escapeHtml(typeLabel)}${order.tableOrAddress ? ` · ${escapeHtml(order.tableOrAddress)}` : ""}${userEmail}</div>
                ${order.phone ? `<div class="small text-espresso-muted">โทร: ${escapeHtml(order.phone)}</div>` : ""}
              </td>
              <td>
                <div class="small">${itemsSummary}</div>
                ${order.note ? `<div class="small text-gold">หมายเหตุ: ${escapeHtml(order.note)}</div>` : ""}
              </td>
              <td class="fw-bold text-gold">${formatPrice(order.totalAmount)}</td>
              <td>
                <select class="form-select et-input form-select-sm" data-order-status-id="${escapeHtml(order._id)}" aria-label="สถานะคำสั่งซื้อ">
                  ${["pending", "preparing", "ready", "completed", "cancelled"]
                    .map(
                      (st) =>
                        `<option value="${st}" ${order.status === st ? "selected" : ""}>${escapeHtml(STATUS_LABELS[st] || st)}</option>`
                    )
                    .join("")}
                </select>
              </td>
            </tr>
          `;
        })
        .join("");
    } catch (err) {
      window.ETCoffee.showToast(err.message || "โหลดรายการคำสั่งซื้อไม่สำเร็จ", true);
    }
  }

  function openProductModal(product = null) {
    const titleEl = document.getElementById("productFormModalTitle");
    const idField = document.getElementById("productIdField");
    const nameField = document.getElementById("productNameField");
    const catField = document.getElementById("productCategoryField");
    const priceField = document.getElementById("productPriceField");
    const descField = document.getElementById("productDescField");
    const availField = document.getElementById("productAvailableField");

    if (imageFileInput) imageFileInput.value = "";

    if (product) {
      titleEl.textContent = "แก้ไขข้อมูลสินค้า";
      idField.value = product._id;
      nameField.value = product.name || "";
      catField.value = product.category || "Coffee";
      priceField.value = product.price ?? 0;
      descField.value = product.description || "";
      availField.checked = product.isAvailable !== false;
      imagePathInput.value = product.image || "";
      imagePreviewEl.src = product.image || "menu-image/Coffee-Logo.jpeg";
    } else {
      titleEl.textContent = "เพิ่มสินค้าใหม่";
      idField.value = "";
      productForm.reset();
      catField.value = "Coffee";
      availField.checked = true;
      imagePathInput.value = "menu-image/Coffee-Logo.jpeg";
      imagePreviewEl.src = "menu-image/Coffee-Logo.jpeg";
    }

    bootstrap.Modal.getOrCreateInstance(productFormModalEl).show();
  }

  imageFileInput?.addEventListener("change", () => {
    const file = imageFileInput.files && imageFileInput.files[0];
    if (file) {
      imagePreviewEl.src = URL.createObjectURL(file);
    }
  });

  imagePathInput?.addEventListener("input", () => {
    if (imageFileInput?.files?.length) return;
    const val = imagePathInput.value.trim();
    imagePreviewEl.src = val || "menu-image/Coffee-Logo.jpeg";
  });

  document
    .getElementById("openCreateProductBtn")
    ?.addEventListener("click", () => openProductModal(null));

  document
    .getElementById("adminProductSearch")
    ?.addEventListener("input", renderProductsTable);
  document
    .getElementById("adminProductCategoryFilter")
    ?.addEventListener("change", renderProductsTable);
  document
    .getElementById("refreshAdminProductsBtn")
    ?.addEventListener("click", loadProducts);
  document
    .getElementById("adminOrderStatusFilter")
    ?.addEventListener("change", loadOrders);
  document
    .getElementById("refreshAdminOrdersBtn")
    ?.addEventListener("click", loadOrders);

  productForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("productIdField").value.trim();
    const name = document.getElementById("productNameField").value.trim();
    const category = document.getElementById("productCategoryField").value;
    const price = document.getElementById("productPriceField").value;
    const description = document.getElementById("productDescField").value.trim();
    const isAvailable = document.getElementById("productAvailableField").checked;
    const imagePath = imagePathInput.value.trim();
    const file = imageFileInput?.files?.[0];

    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", category);
    formData.append("price", price);
    formData.append("description", description);
    formData.append("isAvailable", String(isAvailable));
    if (file) {
      formData.append("imageFile", file);
    } else if (imagePath) {
      formData.append("image", imagePath);
    }

    const saveBtn = document.getElementById("saveProductBtn");
    if (saveBtn) saveBtn.disabled = true;
    try {
      const url = id ? `/api/products/${id}` : "/api/products";
      const method = id ? "PUT" : "POST";
      const data = await window.ETCoffee.apiFetch(url, {
        method,
        body: formData,
      });

      bootstrap.Modal.getInstance(productFormModalEl)?.hide();
      window.ETCoffee.showToast(data.message || "บันทึกข้อมูลสินค้าสำเร็จ");
      await loadProducts();
    } catch (err) {
      window.ETCoffee.showToast(err.message || "บันทึกสินค้าไม่สำเร็จ", true);
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });

  productsTbody?.addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit-product]");
    if (editBtn) {
      const id = editBtn.getAttribute("data-edit-product");
      const prod = products.find((p) => p._id === id);
      if (prod) openProductModal(prod);
      return;
    }

    const delBtn = e.target.closest("[data-delete-product]");
    if (delBtn) {
      const id = delBtn.getAttribute("data-delete-product");
      const prod = products.find((p) => p._id === id);
      if (!prod) return;
      pendingDeleteId = id;
      const targetNameEl = document.getElementById("deleteTargetName");
      if (targetNameEl) targetNameEl.textContent = prod.name;
      bootstrap.Modal.getOrCreateInstance(deleteConfirmModalEl).show();
      return;
    }

    const toggleBtn = e.target.closest("[data-toggle-avail]");
    if (toggleBtn) {
      const id = toggleBtn.getAttribute("data-toggle-avail");
      const prod = products.find((p) => p._id === id);
      if (!prod) return;
      try {
        await window.ETCoffee.apiFetch(`/api/products/${id}`, {
          method: "PUT",
          body: { isAvailable: !(prod.isAvailable !== false) },
        });
        window.ETCoffee.showToast("อัปเดตสถานะสินค้าแล้ว");
        await loadProducts();
      } catch (err) {
        window.ETCoffee.showToast(err.message, true);
      }
    }
  });

  document
    .getElementById("confirmDeleteProductBtn")
    ?.addEventListener("click", async () => {
      if (!pendingDeleteId) return;
      const btn = document.getElementById("confirmDeleteProductBtn");
      if (btn) btn.disabled = true;
      try {
        const data = await window.ETCoffee.apiFetch(
          `/api/products/${pendingDeleteId}`,
          { method: "DELETE" }
        );
        pendingDeleteId = null;
        bootstrap.Modal.getInstance(deleteConfirmModalEl)?.hide();
        window.ETCoffee.showToast(data.message || "ลบสินค้าสำเร็จ");
        await loadProducts();
      } catch (err) {
        window.ETCoffee.showToast(err.message || "ลบสินค้าไม่สำเร็จ", true);
      } finally {
        if (btn) btn.disabled = false;
      }
    });

  ordersTbody?.addEventListener("change", async (e) => {
    const select = e.target.closest("[data-order-status-id]");
    if (!select) return;
    const orderId = select.getAttribute("data-order-status-id");
    const status = select.value;

    try {
      const data = await window.ETCoffee.apiFetch(
        `/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          body: { status },
        }
      );
      window.ETCoffee.showToast(data.message || "อัปเดตสถานะออเดอร์แล้ว");
      await loadOrders();
    } catch (err) {
      window.ETCoffee.showToast(err.message || "อัปเดตสถานะไม่สำเร็จ", true);
      await loadOrders();
    }
  });

  window.ETCoffee.onAuthReady((user) => {
    if (!user) {
      window.location.href = `/login.html?redirect=${encodeURIComponent("/admin.html")}`;
      return;
    }

    if (user.role !== "admin") {
      accessDeniedEl.classList.remove("d-none");
      dashboardContentEl.classList.add("d-none");
      return;
    }

    accessDeniedEl.classList.add("d-none");
    dashboardContentEl.classList.remove("d-none");
    loadProducts();
    loadOrders();
  });
})();
