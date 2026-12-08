/* Vanilla JS State Management for Shine Luxury Watch Bag & COD Checkout */
(function () {
  const STORAGE_KEY = "shine_luxury_watch_bag_v1";

  function loadBag() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  const state = {
    bag: loadBag(),
    listeners: []
  };

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bag));
    state.listeners.forEach((fn) => fn(state.bag));
  }

  window.ShineStore = {
    getBag() {
      return state.bag;
    },
    subscribe(fn) {
      state.listeners.push(fn);
      fn(state.bag);
    },
    addItem(productId, variant) {
      const product = window.SHINE_PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      const chosenVariant = variant || product.variants[0];
      const key = `${product.id}__${chosenVariant}`;
      const existing = state.bag.find((item) => item.key === key);

      if (existing) {
        existing.qty += 1;
      } else {
        state.bag.push({
          key,
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          variant: chosenVariant,
          qty: 1
        });
      }
      persist();
    },
    updateQty(key, delta) {
      const idx = state.bag.findIndex((item) => item.key === key);
      if (idx === -1) return;
      state.bag[idx].qty += delta;
      if (state.bag[idx].qty <= 0) {
        state.bag.splice(idx, 1);
      }
      persist();
    },
    getTotals() {
      const count = state.bag.reduce((sum, item) => sum + item.qty, 0);
      const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
      return { count, subtotal };
    },
    buildWhatsAppOrderUrl(customerArea) {
      const lines = state.bag.map(
        (item, i) => `${i + 1}. ${item.name} (${item.variant}) × ${item.qty} — ₹${(item.price * item.qty).toLocaleString("en-IN")}`
      );
      const { subtotal } = this.getTotals();
      const message = [
        `Hello Shine Luxury (@shineluxury007)! I'd like to place a COD / Express watch order:`,
        ``,
        ...lines,
        ``,
        `Estimated Total: ₹${subtotal.toLocaleString("en-IN")}`,
        `Delivery Area: ${customerArea || "Howrah / Kolkata (Cash on Delivery)"}`
      ].join("\n");

      return `https://wa.me/${window.SHINE_BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
    }
  };
})();
