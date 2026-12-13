const product = window.PRODUCT;
const cart = window.ANTERO_CART;

document.getElementById("bag-count").textContent = cart.count();
document.getElementById("open-cart").addEventListener("click", () => {
  location.href = "../productos.html?carrito=abrir";
});
const viewer = document.getElementById("product-viewer");
const viewerTilt = document.getElementById("viewer-tilt");
if (viewer && viewerTilt) {
  let rotation = 0;
  let tilt = 0;
  let zoom = 1;
  let dragging = false;
  let previousX = 0;
  let previousY = 0;
  let autoRotate = false;

  function renderView() {
    viewerTilt.style.transform = `rotateY(${rotation}deg) rotateX(${tilt}deg) scale(${zoom})`;
  }

  function hideHint() {
    document.querySelector(".viewer-hint")?.classList.add("hidden");
  }

  viewer.addEventListener("pointerdown", event => {
    if (event.target.closest(".viewer-controls")) return;
    dragging = true;
    autoRotate = false;
    previousX = event.clientX;
    previousY = event.clientY;
    viewer.classList.add("dragging");
    viewer.setPointerCapture(event.pointerId);
    hideHint();
  });
  viewer.addEventListener("pointermove", event => {
    if (!dragging || window.product360) return;
    rotation += (event.clientX - previousX) * 0.42;
    tilt = Math.max(-8, Math.min(8, tilt + (event.clientY - previousY) * 0.08));
    previousX = event.clientX;
    previousY = event.clientY;
    renderView();
  });
  viewer.addEventListener("pointerup", event => {
    dragging = false;
    viewer.classList.remove("dragging");
    if (viewer.hasPointerCapture(event.pointerId)) viewer.releasePointerCapture(event.pointerId);
  });

  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
    autoRotate = false;
    hideHint();
    const action = button.dataset.view;
    if (action === "left" && window.product360) window.product360.left();
    if (action === "right" && window.product360) window.product360.right();
    if (action === "reset" && window.product360) window.product360.reset();
    if (action === "zoom" && window.product360) window.product360.zoom();
    if (!window.product360) {
      if (action === "left") rotation -= 18;
      if (action === "right") rotation += 18;
      if (action === "reset") { rotation = 0; tilt = 0; zoom = 1; }
      if (action === "zoom") zoom = zoom >= 1.25 ? 1 : zoom + 0.12;
      renderView();
    }
  }));

  let lastFrame = performance.now();
  function animate(now) {
    if (autoRotate && now - lastFrame > 35) {
      rotation += 0.25;
      renderView();
      lastFrame = now;
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

document.getElementById("add-to-cart").addEventListener("click", () => {
  const slug = `${product.brand}-${product.name}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  cart.add({...product, slug, displayName: `${product.brand} ${product.name}`});
  document.getElementById("bag-count").textContent = cart.count();
  const toast = document.getElementById("toast");
  toast.textContent = "Añadido a tu bolsa";
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
});