window.ANTERO_CART = (() => {
  const storageKey = "anteroperfums-cart";

  function read() {
    try {
      const items = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (Array.isArray(items)) return {};
      if (!window.NTERO_PRODUCTS) return items;

      return Object.fromEntries(Object.entries(items).map(([slug, item]) => {
        const current = window.NTERO_PRODUCTS.find(product =>
          product.name === item.name && (!item.brand || product.brand === item.brand)
        );
        return [slug, current ? {
          ...item,
          price: current.price,
          regularPrice: current.regularPrice,
          onOffer: current.onOffer,
          size: current.size,
          image: current.image
        } : item];
      }));
    } catch {
      return {};
    }
  }

  function write(items) {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }

  function whatsappLink(message) {
    return `https://wa.me/51977516534?text=${encodeURIComponent(message)}`;
  }

  function formatPrice(price) {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2
    }).format(price);
  }

  return {
    list() {
      return Object.values(read());
    },
    count() {
      return this.list().reduce((sum, item) => sum + item.quantity, 0);
    },
    total() {
      return this.list().reduce((sum, item) => sum + item.price * item.quantity, 0);
    },
    productLink(product) {
      const name = product.displayName || [product.brand, product.name].filter(Boolean).join(" ");
      const message = [
        "Hola, quiero consultar este perfume:",
        `Producto: ${name}`,
        product.size ? `Presentación: ${product.size}` : null,
        `Precio referencial: ${formatPrice(product.price)}`,
        "¿Tienen disponibilidad?"
      ].filter(Boolean).join("\n");
      return whatsappLink(message);
    },
    checkoutLink() {
      const items = this.list();
      const lines = items.map(item =>
        `- ${item.displayName} x${item.quantity} (${formatPrice(item.price * item.quantity)})`
      );
      const message = [
        "Hola, quiero realizar este pedido en ANTEROPERFUMS:",
        "",
        ...lines,
        "",
        `Total referencial: ${formatPrice(this.total())}`,
        "Por favor, confirmen disponibilidad y envío."
      ].join("\n");
      return whatsappLink(message);
    },
    add(product) {
      const items = read();
      const current = items[product.slug];
      items[product.slug] = {
        ...current,
        ...product,
        quantity: (current?.quantity || 0) + 1
      };
      write(items);
    },
    remove(slug) {
      const items = read();
      delete items[slug];
      write(items);
    }
  };
})();