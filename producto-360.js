import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const canvas = document.getElementById("product-360");
const product = window.PRODUCT;
if (!canvas || !product) {
  throw new Error("360 viewer not available");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color("#edeee8");

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 1.55, 9.2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const productGroup = new THREE.Group();
productGroup.scale.setScalar(0.72);
productGroup.position.y = -0.22;
scene.add(productGroup);

const family = `${product.family || ""}`.toLowerCase();
let liquidColor = 0xb66a29;
if (/azul|marina|limon|lima|menta|citr/.test(family)) liquidColor = 0x4f8194;
else if (/rosa|floral|frambuesa|pistacho/.test(family)) liquidColor = 0xaa6870;
else if (/violeta|uva/.test(family)) liquidColor = 0x71507f;
else if (/oud|tabaco|cuero|ambar/.test(family)) liquidColor = 0x70472d;

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xf5f1dc,
  roughness: 0.12,
  metalness: 0,
  transmission: 0.72,
  thickness: 0.12,
  transparent: true,
  opacity: 0.72,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
  ior: 1.45
});

const liquidMaterial = new THREE.MeshPhysicalMaterial({
  color: liquidColor,
  roughness: 0.2,
  metalness: 0,
  transmission: 0.18,
  transparent: true,
  opacity: 0.88,
  clearcoat: 0.55
});

const isKhamrah = String(product.name).toLowerCase() === "khamrah";

if (isKhamrah) {
  function extrudedBottleShape(width, height, radius) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = 0;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }

  const outerShape = extrudedBottleShape(2.16, 2.72, 0.22);
  const outerGlass = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outerShape, { depth: 1.48, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4, steps: 1, curveSegments: 8 }),
    new THREE.MeshPhysicalMaterial({ color: 0xc99943, roughness: 0.09, metalness: 0.05, transmission: 0.48, thickness: 0.22, transparent: true, opacity: 0.78, clearcoat: 1, ior: 1.48 })
  );
  outerGlass.geometry.translate(0, 0.08, -0.74);
  productGroup.add(outerGlass);

  const liquidShape = extrudedBottleShape(1.82, 1.78, 0.16);
  const liquid = new THREE.Mesh(
    new THREE.ExtrudeGeometry(liquidShape, { depth: 1.28, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, steps: 1 }),
    new THREE.MeshPhysicalMaterial({ color: 0x8f3f08, roughness: 0.14, transmission: 0.08, transparent: true, opacity: 0.98, clearcoat: 0.9 })
  );
  liquid.geometry.translate(0, 0.18, -0.64);
  productGroup.add(liquid);

  const glassEdges = new THREE.EdgesGeometry(outerGlass.geometry, 28);
  const edgeLines = new THREE.LineSegments(glassEdges, new THREE.LineBasicMaterial({ color: 0xf8eee0, transparent: true, opacity: 0.7 }));
  productGroup.add(edgeLines);

  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.58, 1.02),
    new THREE.MeshPhysicalMaterial({ color: 0xf3edd8, roughness: 0.08, transmission: 0.78, transparent: true, opacity: 0.72, clearcoat: 1 })
  );
  neck.position.y = 3.22;
  productGroup.add(neck);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 1.10, 1.42),
    new THREE.MeshStandardMaterial({ color: 0x1a1a17, roughness: 0.18, metalness: 0.38 })
  );
  cap.position.y = 4.02;
  productGroup.add(cap);

  const capInset = new THREE.Mesh(
    new THREE.BoxGeometry(1.20, 0.12, 1.20),
    new THREE.MeshStandardMaterial({ color: 0xc7a75b, roughness: 0.28, metalness: 0.72 })
  );
  capInset.position.y = 3.50;
  productGroup.add(capInset);

  for (const x of [-0.34, 0, 0.34]) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 1.92, 0.04),
      new THREE.MeshPhysicalMaterial({ color: 0xfff1d2, roughness: 0.12, transmission: 0.7, transparent: true, opacity: 0.48 })
    );
    rib.position.set(x, 1.42, 0.82);
    rib.rotation.z = x * -0.16;
    productGroup.add(rib);
  }
} else {
  const profile = [
    [0.00, 0.10], [0.10, 0.18], [0.42, 1.12], [1.58, 1.18],
    [2.24, 1.08], [2.52, 0.82], [2.62, 0.68]
  ].map(([y, r]) => new THREE.Vector2(r, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), glassMaterial);
  productGroup.add(glass);

  const liquidProfile = [
    new THREE.Vector2(0.02, 0.26), new THREE.Vector2(1.04, 0.26),
    new THREE.Vector2(1.10, 0.90), new THREE.Vector2(1.08, 1.70),
    new THREE.Vector2(0.88, 1.92), new THREE.Vector2(0.02, 1.92)
  ];
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidProfile, 64), liquidMaterial);
  productGroup.add(liquid);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.45, 64),
    new THREE.MeshPhysicalMaterial({ color: 0xe9e7da, roughness: 0.18, clearcoat: 1 })
  );
  neck.position.y = 2.78;
  productGroup.add(neck);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.68, 0.92, 64),
    new THREE.MeshStandardMaterial({ color: 0x171711, roughness: 0.22, metalness: 0.42 })
  );
  cap.position.y = 3.42;
  productGroup.add(cap);
}

const labelCanvas = document.createElement("canvas");
labelCanvas.width = 768;
labelCanvas.height = 512;
const context = labelCanvas.getContext("2d");
const isKhamrahLabel = String(product.name).toLowerCase() === "khamrah";
if (isKhamrahLabel) {
  context.fillStyle = "#554a31";
  context.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
  context.textAlign = "center";
  context.fillStyle = "#d8bf78";
  context.font = "700 108px Georgia";
  context.fillText("خَـمْـرَة", 384, 210);
  context.font = "600 48px Georgia";
  context.fillText("KHAMRAH", 384, 286);
  context.font = "400 38px Georgia";
  context.fillText("Lattafa", 384, 350);
} else {
  context.fillStyle = "#f2f0e5";
  context.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
  context.textAlign = "center";
  context.fillStyle = "#17251f";
  context.font = "600 46px Georgia";
  context.fillText(String(product.brand || "ANTEROPERFUMS").toUpperCase(), 384, 180);
  context.font = "400 76px Georgia";
  context.fillText(String(product.name || "Perfume"), 384, 290);
  context.fillStyle = "#b66b49";
  context.fillRect(314, 330, 140, 5);
}

const labelTexture = new THREE.CanvasTexture(labelCanvas);
labelTexture.colorSpace = THREE.SRGBColorSpace;
const label = new THREE.Mesh(
  new THREE.PlaneGeometry(1.62, 1.08),
  new THREE.MeshStandardMaterial({ map: labelTexture, roughness: 0.75, side: THREE.DoubleSide })
);
label.position.set(0, 1.28, 1.10);
productGroup.add(label);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(3.4, 64),
  new THREE.ShadowMaterial({ color: 0x17251f, opacity: 0.18 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.02;
floor.receiveShadow = true;
scene.add(floor);

const hemi = new THREE.HemisphereLight(0xffffff, 0x9f9d8e, 2.4);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff7e8, 3.2);
key.position.set(4, 7, 5);
key.castShadow = true;
scene.add(key);

const rim = new THREE.DirectionalLight(0xcce2d5, 1.5);
rim.position.set(-5, 3, -2);
scene.add(rim);

let targetRotation = -0.18;
let targetTilt = 0;
let dragging = false;
let previousX = 0;
let previousY = 0;
let zoom = 9.2;

const canvasWrap = canvas.parentElement;
canvasWrap.addEventListener("pointerdown", event => {
  if (event.target.closest(".viewer-controls")) return;
  dragging = true;
  previousX = event.clientX;
  previousY = event.clientY;
  canvasWrap.setPointerCapture(event.pointerId);
  document.querySelector(".viewer-hint")?.classList.add("hidden");
});
canvasWrap.addEventListener("pointermove", event => {
  if (!dragging) return;
  targetRotation += (event.clientX - previousX) * 0.012;
  targetTilt = Math.max(-0.12, Math.min(0.12, targetTilt + (event.clientY - previousY) * 0.0015));
  previousX = event.clientX;
  previousY = event.clientY;
});
canvasWrap.addEventListener("pointerup", event => {
  dragging = false;
  if (canvasWrap.hasPointerCapture(event.pointerId)) canvasWrap.releasePointerCapture(event.pointerId);
});

window.product360 = {
  left() { targetRotation -= 0.32; },
  right() { targetRotation += 0.32; },
  reset() { targetRotation = -0.18; targetTilt = 0; zoom = 9.2; },
  zoom() { zoom = zoom > 8.2 ? 7.8 : 9.2; }
};

function resize() {
  const bounds = canvasWrap.getBoundingClientRect();
  const width = Math.max(1, Math.floor(bounds.width));
  const height = Math.max(1, Math.floor(bounds.height));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resize);
resize();

function animate() {
  productGroup.rotation.y += (targetRotation - productGroup.rotation.y) * 0.08;
  productGroup.rotation.x += (targetTilt - productGroup.rotation.x) * 0.08;
  camera.position.z += (zoom - camera.position.z) * 0.08;
  camera.lookAt(0, 1.72, 0);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
