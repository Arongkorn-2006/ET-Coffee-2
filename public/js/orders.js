(function () {
  const container = document.getElementById("ordersListContainer");
  const refreshBtn = document.getElementById("refreshOrdersBtn");

  async function loadMyOrders() {
    const {
      apiFetch,
      escapeHtml,
      formatPrice,
      formatDate,
      STATUS_LABELS,
      ORDER_TYPE_LABELS,
    } = window.ETCoffee;

    if (!container) return;

    try {
      const data = await apiFetch("/api/orders/my");
      const orders = Array.isArray(data.orders) ? data.orders : [];

      if (orders.length === 0) {
        container.innerHTML = `
          <div class="text-center py-5 border border-cream rounded-4">
            <i class="fa-solid fa-receipt fs-2 text-gold mb-2 d-block"></i>
            <p class="text-espresso fw-semibold mb-1">คุณยังไม่มีรายการสั่งซื้อ</p>
            <p class="text-espresso-muted small mb-3">เริ่มต้นเลือกเครื่องดื่มและเบเกอรี่จากเมนูของเราได้เลย</p>
            <a href="/menu.html" class="btn-gold">ไปหน้าเมนูทั้งหมด</a>
          </div>
        `;
        return;
      }

      container.innerHTML = orders
        .map((order) => {
          const statusText = STATUS_LABELS[order.status] || order.status;
          const typeText = ORDER_TYPE_LABELS[order.orderType] || order.orderType;
          const locationText = order.tableOrAddress
            ? ` · ${escapeHtml(order.tableOrAddress)}`
            : "";

          return `
            <article class="order-card">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-2 border-bottom border-cream">
                <div>
                  <span class="fw-bold me-2" style="font-family: var(--font-display);">${escapeHtml(order.orderCode)}</span>
                  <span class="text-espresso-muted small">${escapeHtml(formatDate(order.createdAt))}</span>
                </div>
                <span class="status-badge status-${escapeHtml(order.status)}">${escapeHtml(statusText)}</span>
              </div>

              <div class="small text-espresso-muted mb-2">
                <span>ผู้รับ: <strong class="text-espresso">${escapeHtml(order.customerName)}</strong></span>
                <span class="mx-2">|</span>
                <span>รูปแบบ: ${escapeHtml(typeText)}${locationText}</span>
                ${order.note ? `<span class="mx-2">|</span><span>หมายเหตุ: ${escapeHtml(order.note)}</span>` : ""}
              </div>

              <div class="mb-2">
                ${order.items
                  .map(
                    (item) => `
                  <div class="order-item-row">
                    <span>
                      ${escapeHtml(item.name)}
                      ${item.sweetness ? `<span class="sweetness-badge">หวาน ${escapeHtml(item.sweetness)}</span>` : ""}
                      <span class="text-espresso-muted">x ${item.quantity}</span>
                    </span>
                    <span class="fw-semibold">${formatPrice(item.price * item.quantity)}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>

              <div class="d-flex justify-content-between align-items-center pt-2 fw-bold">
                <span>ยอดชำระรวม</span>
                <span class="fs-5 text-gold">${formatPrice(order.totalAmount)}</span>
              </div>
            </article>
          `;
        })
        .join("");
    } catch (err) {
      container.innerHTML = `
        <div class="text-center py-5 border border-cream rounded-4">
          <p class="text-espresso fw-semibold mb-1">โหลดประวัติคำสั่งซื้อไม่สำเร็จ</p>
          <p class="text-espresso-muted small mb-0">${escapeHtml(err.message)}</p>
        </div>
      `;
    }
  }

  refreshBtn?.addEventListener("click", loadMyOrders);

  window.ETCoffee.onAuthReady((user) => {
    if (!user) {
      window.location.href = `/login.html?redirect=${encodeURIComponent("/orders.html")}`;
      return;
    }
    loadMyOrders();
  });
})();
