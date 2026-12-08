/* Main UI Controller: Watch Grid, Filters, Quick-View, Bag Drawer & Concierge */
(function () {
  let activeCategory = "all";
  let activeModalProduct = null;
  let selectedVariant = null;

  function resolveAssetPath(path) {
    if (!path || path.startsWith("http")) return path;
    return window.location.pathname.includes("/pages/") ? `../${path}` : path;
  }

  function showToast(text) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-shown");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-shown"), 2600);
  }

  function renderProductGrid(containerId, limit) {
    const grid = document.getElementById(containerId);
    if (!grid) return;

    let items = window.SHINE_PRODUCTS;
    if (activeCategory !== "all") {
      items = items.filter((p) => p.category === activeCategory);
    }
    if (limit) {
      items = items.slice(0, limit);
    }

    grid.innerHTML = items
      .map(
        (product) => `
      <article class="product-card" data-reveal>
        <div class="product-card__media" data-cursor="Inspect" data-quick-view="${product.id}">
          <img src="${resolveAssetPath(product.image)}" alt="${product.name}" loading="lazy" />
          <span class="product-card__tag">${product.tag}</span>
          <button type="button" class="product-card__quick" data-quick-view="${product.id}">
            Quick View &amp; Select
          </button>
        </div>
        <div class="product-card__body">
          <span class="product-card__cat">${product.categoryLabel}</span>
          <div class="product-card__row">
            <h3 class="product-card__title">${product.name}</h3>
            <div class="product-card__price">
              <s>₹${product.mrp.toLocaleString("en-IN")}</s>₹${product.price.toLocaleString("en-IN")}
            </div>
          </div>
          <span class="product-card__perk">${product.perk}</span>
        </div>
      </article>`
      )
      .join("");

    if (window.refreshScrollReveals) window.refreshScrollReveals();
  }

  function openQuickView(productId) {
    const product = window.SHINE_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    activeModalProduct = product;
    selectedVariant = product.variants[0];

    const modal = document.getElementById("quick-modal");
    const backdrop = document.getElementById("overlay-backdrop");
    if (!modal || !backdrop) return;

    document.getElementById("qm-image").src = resolveAssetPath(product.image);
    document.getElementById("qm-image").alt = product.name;
    document.getElementById("qm-category").textContent = product.categoryLabel;
    document.getElementById("qm-title").textContent = product.name;
    document.getElementById("qm-price").innerHTML = `<s>₹${product.mrp.toLocaleString("en-IN")}</s> ₹${product.price.toLocaleString("en-IN")}`;
    document.getElementById("qm-desc").textContent = product.description;
    document.getElementById("qm-perk").textContent = product.perk;

    const variantWrap = document.getElementById("qm-variants");
    variantWrap.innerHTML = product.variants
      .map(
        (v, idx) =>
          `<button type="button" class="variant-chip ${idx === 0 ? "is-selected" : ""}" data-variant="${v}">${v}</button>`
      )
      .join("");

    modal.classList.add("is-open");
    backdrop.classList.add("is-open");
  }

  function closeOverlays() {
    document.getElementById("quick-modal")?.classList.remove("is-open");
    document.getElementById("bag-drawer")?.classList.remove("is-open");
    document.getElementById("mobile-drawer")?.classList.remove("is-open");
    document.getElementById("overlay-backdrop")?.classList.remove("is-open");
  }

  function openBagDrawer() {
    document.getElementById("bag-drawer")?.classList.add("is-open");
    document.getElementById("overlay-backdrop")?.classList.add("is-open");
  }

  function syncBagUI(bag) {
    const { count, subtotal } = window.ShineStore.getTotals();
    document.querySelectorAll("[data-bag-count]").forEach((el) => {
      el.textContent = count;
    });

    const listEl = document.getElementById("bag-items");
    const subtotalEl = document.getElementById("bag-subtotal");
    if (!listEl || !subtotalEl) return;

    subtotalEl.textContent = `₹${subtotal.toLocaleString("en-IN")}`;

    if (bag.length === 0) {
      listEl.innerHTML = `<p style="color: var(--text-secondary); padding-block: 2rem;">Your watch bag is empty. Select any timepiece under ₹5,000 to start a Cash on Delivery order.</p>`;
      return;
    }

    listEl.innerHTML = bag
      .map(
        (item) => `
      <div class="bag-item">
        <img src="${resolveAssetPath(item.image)}" alt="${item.name}" />
        <div>
          <strong style="font-family: var(--font-serif); font-size: 1.15rem; display: block;">${item.name}</strong>
          <span style="font-size: 0.78rem; color: var(--text-secondary);">${item.variant}</span>
          <div class="bag-qty">
            <button type="button" data-qty-key="${item.key}" data-qty-delta="-1">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-key="${item.key}" data-qty-delta="1">+</button>
          </div>
        </div>
        <strong style="font-size: 0.9rem;">₹${(item.price * item.qty).toLocaleString("en-IN")}</strong>
      </div>`
      )
      .join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const isFullCatalog = Boolean(document.getElementById("full-catalog-grid"));
    renderProductGrid(isFullCatalog ? "full-catalog-grid" : "featured-grid", isFullCatalog ? null : 6);

    window.ShineStore.subscribe(syncBagUI);

    document.addEventListener("click", (e) => {
      const filterBtn = e.target.closest("[data-filter]");
      if (filterBtn) {
        activeCategory = filterBtn.getAttribute("data-filter");
        document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("is-active"));
        filterBtn.classList.add("is-active");
        renderProductGrid(isFullCatalog ? "full-catalog-grid" : "featured-grid", isFullCatalog ? null : 6);
        return;
      }

      const qvBtn = e.target.closest("[data-quick-view]");
      if (qvBtn) {
        openQuickView(qvBtn.getAttribute("data-quick-view"));
        return;
      }

      const variantBtn = e.target.closest("[data-variant]");
      if (variantBtn) {
        selectedVariant = variantBtn.getAttribute("data-variant");
        document.querySelectorAll("[data-variant]").forEach((b) => b.classList.remove("is-selected"));
        variantBtn.classList.add("is-selected");
        return;
      }

      if (e.target.closest("#qm-add-btn") && activeModalProduct) {
        window.ShineStore.addItem(activeModalProduct.id, selectedVariant);
        closeOverlays();
        openBagDrawer();
        showToast(`Added ${activeModalProduct.name} to bag`);
        return;
      }

      const qtyBtn = e.target.closest("[data-qty-key]");
      if (qtyBtn) {
        window.ShineStore.updateQty(
          qtyBtn.getAttribute("data-qty-key"),
          Number(qtyBtn.getAttribute("data-qty-delta"))
        );
        return;
      }

      if (e.target.closest("[data-open-bag]")) {
        openBagDrawer();
        return;
      }

      if (e.target.closest("[data-open-menu]")) {
        document.getElementById("mobile-drawer")?.classList.add("is-open");
        return;
      }

      if (e.target.closest("[data-close-overlay]") || e.target.id === "overlay-backdrop") {
        closeOverlays();
        return;
      }

      if (e.target.closest("#whatsapp-checkout-btn")) {
        const area = document.getElementById("bag-area-input")?.value.trim();
        if (window.ShineStore.getBag().length === 0) {
          showToast("Add at least one watch to order via WhatsApp.");
          return;
        }
        window.open(window.ShineStore.buildWhatsAppOrderUrl(area), "_blank", "noopener");
      }
    });

    const contactForm = document.getElementById("concierge-form");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = contactForm.querySelector("[name='name']").value.trim();
        const interest = contactForm.querySelector("[name='interest']").value;
        const note = contactForm.querySelector("[name='note']").value.trim();
        const msg = `Hi Shine Luxury (@shineluxury007), I'm ${name}. Interested in: ${interest}. ${note}`;
        window.open(
          `https://wa.me/${window.SHINE_BUSINESS.whatsappNumber}?text=${encodeURIComponent(msg)}`,
          "_blank",
          "noopener"
        );
        showToast("Opening WhatsApp concierge...");
      });
    }
  });
})();
