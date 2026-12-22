(function () {
  const DEFAULT_CATEGORIES = [
    "Coffee",
    "Cocoa",
    "Tea",
    "Bakery",
    "Energy Boosters",
  ];

  let allProducts = [];
  let selectedCategory = "all";
  let searchQuery = "";

  const menuContainer = document.getElementById("menuContainer");
  const categoryTabs = document.getElementById("categoryTabs");
  const searchInput = document.getElementById("menuSearchInput");

  function syncCategoryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat && DEFAULT_CATEGORIES.includes(cat)) {
      selectedCategory = cat;
    }
    updateActiveTab();
  }

  function updateActiveTab() {
    if (!categoryTabs) return;
    categoryTabs.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.getAttribute("data-category") === selectedCategory
      );
    });
  }

  function renderSweetnessPicker(item, soldOut) {
    const { SWEETNESS_LEVELS, NON_DRINK_CATEGORIES, escapeHtml } =
      window.ETCoffee;
    if (NON_DRINK_CATEGORIES.has(item.category)) return "";

    const groupName = `sweetness-${item._id}`;
    return `
      <fieldset class="sweetness-group" ${soldOut ? "disabled" : ""}>
        <legend class="sweetness-label">ระดับความหวาน</legend>
        <div class="sweetness-options">
          ${SWEETNESS_LEVELS.map((level) => {
            const inputId = `${groupName}-${level.replace("%", "")}`;
            const isChecked = level === "100%";
            return `
              <div class="sweetness-option">
                <input
                  type="radio"
                  class="sweetness-radio"
                  name="${escapeHtml(groupName)}"
                  id="${escapeHtml(inputId)}"
                  value="${escapeHtml(level)}"
                  ${isChecked ? "checked" : ""}
                  ${soldOut ? "disabled" : ""}
                >
                <label class="sweetness-pill" for="${escapeHtml(inputId)}">
                  <span class="sweetness-check" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
                  <span>${escapeHtml(level)}</span>
                </label>
              </div>
            `;
          }).join("")}
        </div>
      </fieldset>
    `;
  }

  function getSelectedSweetness(cardEl, product) {
    if (!product || window.ETCoffee.NON_DRINK_CATEGORIES.has(product.category)) {
      return "";
    }
    const checked = cardEl?.querySelector(".sweetness-radio:checked");
    return checked ? checked.value : "100%";
  }

  function renderProducts() {
    const { escapeHtml, formatPrice } = window.ETCoffee;
    if (!menuContainer) return;

    const query = searchQuery.trim().toLowerCase();
    const filtered = allProducts.filter((item) => {
      const matchCat =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchSearch =
        !query ||
        (item.name || "").toLowerCase().includes(query) ||
        (item.description || "").toLowerCase().includes(query);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      menuContainer.innerHTML = `
        <div class="text-center py-5 border border-cream rounded-4">
          <i class="fa-solid fa-mug-hot fs-2 text-gold mb-2 d-block"></i>
          <p class="mb-0 text-espresso-muted">ไม่พบเมนูที่ตรงกับเงื่อนไขการค้นหา</p>
        </div>
      `;
      return;
    }

    const categoriesToShow =
      selectedCategory === "all" ? DEFAULT_CATEGORIES : [selectedCategory];

    const sectionsHtml = categoriesToShow
      .map((cat) => {
        const items = filtered.filter((p) => p.category === cat);
        if (items.length === 0) return "";

        return `
          <section class="category-section">
            <h2 class="category-title">
              <span>${escapeHtml(cat)}</span>
              <span class="category-count">${items.length} เมนู</span>
            </h2>
            <div class="menu-grid">
              ${items
                .map((item) => {
                  const soldOut = item.isAvailable === false;
                  const imgSrc = item.image || "menu-image/Coffee-Logo.jpeg";
                  return `
                    <article class="product-card ${soldOut ? "is-unavailable" : ""}">
                      <div class="product-img-wrap">
                        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name)}" class="product-img" loading="lazy">
                        ${soldOut ? `<span class="sold-out-pill">สินค้าหมด</span>` : ""}
                      </div>
                      <div class="product-body">
                        <div class="product-header">
                          <h3 class="product-name">${escapeHtml(item.name)}</h3>
                          <span class="product-price">${formatPrice(item.price)}</span>
                        </div>
                        <p class="product-desc">${escapeHtml(item.description || "")}</p>
                        ${renderSweetnessPicker(item, soldOut)}
                        <div class="product-actions">
                          <button type="button" class="btn-card-order" data-order-id="${escapeHtml(item._id)}" ${soldOut ? "disabled" : ""}>
                            สั่งซื้อทันที
                          </button>
                          <button type="button" class="btn-card-cart" data-add-id="${escapeHtml(item._id)}" ${soldOut ? "disabled" : ""}>
                            ใส่ตะกร้า
                          </button>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");

    menuContainer.innerHTML = sectionsHtml;
  }

  async function loadProducts() {
    try {
      const data = await window.ETCoffee.apiFetch("/api/products");
      allProducts = Array.isArray(data.products) ? data.products : [];
      renderProducts();
    } catch (err) {
      if (menuContainer) {
        menuContainer.innerHTML = `
          <div class="text-center py-5 border border-cream rounded-4">
            <p class="text-espresso mb-2 fw-semibold">ไม่สามารถโหลดรายการเมนูได้</p>
            <p class="text-espresso-muted small mb-0">${window.ETCoffee.escapeHtml(err.message)}</p>
          </div>
        `;
      }
    }
  }

  if (categoryTabs) {
    categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      selectedCategory = btn.getAttribute("data-category") || "all";
      updateActiveTab();
      renderProducts();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      renderProducts();
    });
  }

  if (menuContainer) {
    menuContainer.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add-id]");
      if (addBtn) {
        const id = addBtn.getAttribute("data-add-id");
        const product = allProducts.find((p) => p._id === id);
        if (product) {
          const sweetness = getSelectedSweetness(
            addBtn.closest(".product-card"),
            product
          );
          window.ETCoffee.addToCart(product, 1, sweetness);
        }
        return;
      }

      const orderBtn = e.target.closest("[data-order-id]");
      if (orderBtn) {
        const id = orderBtn.getAttribute("data-order-id");
        const product = allProducts.find((p) => p._id === id);
        if (product) {
          const sweetness = getSelectedSweetness(
            orderBtn.closest(".product-card"),
            product
          );
          window.ETCoffee.addToCart(product, 1, sweetness);
          window.ETCoffee.openCartDrawer();
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncCategoryFromUrl();
    loadProducts();
  });
})();
