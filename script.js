const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const parallaxImage = document.querySelector("[data-parallax]");

function syncHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 18);
  if (parallaxImage) {
    const shift = Math.min(window.scrollY * 0.12, 80);
    parallaxImage.style.setProperty("--hero-shift", `${shift}px`);
  }
}

function closeNav() {
  document.body.classList.remove("nav-open");
  header.classList.remove("nav-active");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "開啟選單");
}

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("nav-open");
  header.classList.toggle("nav-active", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "關閉選單" : "開啟選單");
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) closeNav();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNav();
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 },
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const active = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!active) return;

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${active.target.id}`);
    });
  },
  { rootMargin: "-32% 0px -52% 0px", threshold: [0.1, 0.3, 0.55] },
);

navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean)
  .forEach((section) => sectionObserver.observe(section));

const filterButtons = [...document.querySelectorAll("[data-filter]")];
const projectTiles = [...document.querySelectorAll(".project-tile")];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });

    projectTiles.forEach((tile) => {
      const isVisible = filter === "all" || tile.dataset.category === filter;
      tile.classList.toggle("is-hidden", !isVisible);
    });
  });
});

const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-img]");
const lightboxTitle = document.querySelector("[data-lightbox-title]");
const lightboxMeta = document.querySelector("[data-lightbox-meta]");
const closeLightbox = document.querySelector("[data-close]");

projectTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    lightboxImage.src = tile.dataset.img;
    lightboxImage.alt = tile.querySelector("img").alt;
    lightboxTitle.textContent = tile.dataset.title;
    lightboxMeta.textContent = tile.dataset.meta;
    lightbox.showModal();
  });
});

closeLightbox.addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

const form = document.querySelector("[data-form]");
const status = document.querySelector("[data-status]");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  const originalText = button.textContent;

  button.disabled = true;
  button.textContent = "已收到預約";
  status.textContent = "這是靜態示範表單。正式上線時可串接 Email、Line 官方帳號或表單服務。";

  setTimeout(() => {
    form.reset();
    button.disabled = false;
    button.textContent = originalText;
  }, 2600);
});

function createFallbackPlan(canvas) {
  const context = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  const section = document.querySelector(".plan-section");

  function toggleZoom() {
    section.classList.toggle("is-expanded");
    document.body.classList.toggle("plan-expanded", section.classList.contains("is-expanded"));
    window.setTimeout(draw, 180);
  }

  function draw() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    context.fillStyle = "#111817";
    context.fillRect(0, 0, rect.width, rect.height);
    context.save();
    context.translate(rect.width / 2, rect.height / 2 + 10);
    context.rotate(-0.16);
    context.scale(Math.min(rect.width / 900, rect.height / 700), Math.min(rect.width / 900, rect.height / 700));
    context.fillStyle = "#d8ddd6";
    context.strokeStyle = "#f6efe2";
    context.lineWidth = 10;
    context.fillRect(-360, -230, 720, 460);
    context.strokeRect(-360, -230, 720, 460);
    context.strokeStyle = "#323a38";
    context.lineWidth = 8;
    context.strokeRect(-330, -200, 310, 190);
    context.strokeRect(10, -200, 320, 190);
    context.strokeRect(-330, 20, 250, 180);
    context.strokeRect(-50, 20, 380, 180);
    context.fillStyle = "#9d8060";
    context.fillRect(-300, -150, 120, 54);
    context.fillStyle = "#3a625d";
    context.fillRect(80, -140, 170, 70);
    context.fillStyle = "#243f4a";
    context.fillRect(-260, 70, 130, 85);
    context.restore();
  }

  canvas.addEventListener("click", toggleZoom);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && section.classList.contains("is-expanded")) toggleZoom();
  });
  draw();
  window.addEventListener("resize", draw);
}

function initFloorPlan() {
  const canvas = document.querySelector("#floorCanvas");
  if (!canvas) return;
  if (!window.THREE) {
    createFallbackPlan(canvas);
    return;
  }

  const THREE = window.THREE;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111817);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(6.8, 8.4, 8.2);
  camera.lookAt(0, 0, 0);

  const root = new THREE.Group();
  scene.add(root);

  const ambient = new THREE.HemisphereLight(0xf9f0dd, 0x22322f, 1.45);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffd6a8, 2.7);
  sun.position.set(-4.5, 8.5, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  const fill = new THREE.PointLight(0x9d8060, 42, 18);
  fill.position.set(3.5, 3, 4);
  scene.add(fill);

  function textureFromCanvas(drawTexture) {
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 512;
    textureCanvas.height = 512;
    const ctx = textureCanvas.getContext("2d");
    drawTexture(ctx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  const woodTexture = textureFromCanvas((ctx, w, h) => {
    ctx.fillStyle = "#7a5941";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i += 1) {
      const y = i * 16;
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.045)";
      ctx.fillRect(0, y, w, 8);
      ctx.strokeStyle = "rgba(43,31,23,0.38)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(150, y + 8, 320, y - 7, w, y + 3);
      ctx.stroke();
    }
  });
  woodTexture.repeat.set(5.2, 3.4);

  const stoneTexture = textureFromCanvas((ctx, w, h) => {
    ctx.fillStyle = "#a5998a";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i += 1) {
      ctx.strokeStyle = `rgba(255,252,245,${0.04 + Math.random() * 0.08})`;
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      const y = Math.random() * h;
      ctx.moveTo(-20, y);
      ctx.bezierCurveTo(w * 0.3, y + Math.random() * 80 - 40, w * 0.6, y + Math.random() * 80 - 40, w + 20, y + Math.random() * 60 - 30);
      ctx.stroke();
    }
  });
  stoneTexture.repeat.set(1.2, 1.2);

  const rugTexture = textureFromCanvas((ctx, w, h) => {
    ctx.fillStyle = "#d9d4cb";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 7) {
      ctx.strokeStyle = x % 14 ? "rgba(80,78,72,0.12)" : "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + Math.sin(x) * 4, h);
      ctx.stroke();
    }
  });
  rugTexture.repeat.set(1.6, 1.2);

  const materials = {
    floor: new THREE.MeshStandardMaterial({ map: woodTexture, color: 0xd4c8b6, roughness: 0.68, metalness: 0.02 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.74 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x66462f, roughness: 0.54 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTexture, color: 0xb0a394, roughness: 0.52 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0xd7d1c6, roughness: 0.9 }),
    moss: new THREE.MeshStandardMaterial({ color: 0x3a625d, roughness: 0.78 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x243f4a, roughness: 0.72 }),
    copper: new THREE.MeshStandardMaterial({ color: 0x9d8060, roughness: 0.38, metalness: 0.36 }),
    clay: new THREE.MeshStandardMaterial({ color: 0x8d5c4a, roughness: 0.66 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbed2d0,
      metalness: 0,
      roughness: 0.08,
      transmission: 0.35,
      transparent: true,
      opacity: 0.34,
    }),
    rug: new THREE.MeshStandardMaterial({ map: rugTexture, color: 0xe2ddd3, roughness: 0.92 }),
    light: new THREE.MeshStandardMaterial({ color: 0xffd18a, emissive: 0xffa640, emissiveIntensity: 1.1 }),
  };

  function box(name, x, z, w, d, h, material, y = h / 2) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  function cyl(name, x, z, radius, h, material, y = h / 2, segments = 48) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, h, segments), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  box("base", 0, 0, 8.3, 5.7, 0.12, materials.floor, 0);

  const wallSpecs = [
    [0, -2.86, 8.4, 0.14],
    [0, 2.86, 8.4, 0.14],
    [-4.18, 0, 0.14, 5.74],
    [4.18, 0, 0.14, 5.74],
    [-1.55, -1.12, 0.13, 3.12],
    [1.3, -0.12, 0.13, 4.2],
    [-2.62, 0.82, 2.8, 0.12],
    [2.72, 1.02, 2.52, 0.12],
  ];

  const walls = wallSpecs.map(([x, z, w, d]) => box("wall", x, z, w, d, 0.72, materials.wall));

  box("rug", -2.55, -1.25, 2.35, 1.65, 0.035, materials.rug, 0.09);
  box("sofa-base", -2.75, -1.78, 1.65, 0.6, 0.28, materials.moss);
  box("sofa-chaise", -3.05, -1.12, 0.72, 0.92, 0.24, materials.moss);
  box("sofa-back", -2.75, -2.12, 1.72, 0.12, 0.48, materials.moss);
  box("sofa-cushion-a", -3.13, -1.78, 0.46, 0.5, 0.08, materials.fabric, 0.34);
  box("sofa-cushion-b", -2.68, -1.78, 0.46, 0.5, 0.08, materials.fabric, 0.34);
  box("sofa-cushion-c", -2.23, -1.78, 0.46, 0.5, 0.08, materials.fabric, 0.34);
  cyl("coffee-table", -2.25, -0.82, 0.43, 0.18, materials.walnut, 0.18);
  cyl("coffee-table-leg", -2.25, -0.82, 0.08, 0.2, materials.copper, 0.1);

  box("kitchen-wall", 0.1, -2.48, 2.25, 0.22, 0.72, materials.walnut);
  box("island", 0.74, -1.58, 1.42, 0.78, 0.42, materials.stone);
  box("island-shadow-gap", 0.74, -1.16, 1.2, 0.06, 0.08, materials.copper, 0.47);
  box("dining-table", 2.62, -1.36, 1.16, 0.72, 0.18, materials.walnut, 0.38);
  cyl("dining-base", 2.62, -1.36, 0.12, 0.38, materials.copper, 0.19);
  [
    [2.02, -1.36],
    [3.22, -1.36],
    [2.62, -0.82],
    [2.62, -1.9],
  ].forEach(([x, z]) => {
    cyl("dining-chair", x, z, 0.18, 0.2, materials.blue, 0.19, 28);
    box("chair-back", x, z - 0.16, 0.34, 0.05, 0.32, materials.blue, 0.36);
  });

  box("bed-base", -2.72, 1.58, 1.72, 1.16, 0.3, materials.blue);
  box("mattress", -2.72, 1.58, 1.58, 1.02, 0.16, materials.fabric, 0.38);
  box("headboard", -2.72, 2.18, 1.82, 0.12, 0.62, materials.walnut);
  box("pillow-a", -3.1, 1.98, 0.48, 0.24, 0.1, materials.fabric, 0.52);
  box("pillow-b", -2.43, 1.98, 0.48, 0.24, 0.1, materials.fabric, 0.52);
  box("nightstand", -1.65, 1.78, 0.36, 0.36, 0.26, materials.stone);
  box("wardrobe", -0.58, 1.68, 0.36, 1.62, 0.86, materials.walnut);
  box("wardrobe-handle", -0.37, 1.68, 0.025, 1.1, 0.04, materials.copper, 0.62);

  box("desk", 2.45, 1.72, 1.28, 0.48, 0.24, materials.stone, 0.34);
  box("desk-chair", 2.45, 1.18, 0.44, 0.38, 0.24, materials.moss);
  box("storage", 0.15, 0.55, 0.28, 2.1, 0.74, materials.walnut);
  box("vanity", 3.25, 1.9, 0.7, 0.36, 0.36, materials.stone);
  cyl("basin", 3.25, 1.9, 0.18, 0.08, materials.fabric, 0.42, 42);

  const glassPanels = [
    box("glass", 1.9, 0.98, 0.08, 1.9, 0.66, materials.glass),
    box("glass", 3.2, 0.98, 0.08, 1.9, 0.66, materials.glass),
    box("window", -0.6, -2.78, 1.55, 0.045, 0.54, materials.glass),
    box("window", 2.65, -2.78, 1.85, 0.045, 0.54, materials.glass),
  ];
  glassPanels.forEach((panel) => {
    panel.castShadow = false;
  });

  const plantStem = cyl("plant-stem", -3.55, -0.2, 0.025, 0.52, materials.copper, 0.36, 12);
  plantStem.rotation.z = 0.16;
  [
    [-3.48, -0.14, 0.18, 0.06, 0.52],
    [-3.62, -0.09, 0.16, 0.06, 0.58],
    [-3.45, -0.3, 0.14, 0.05, 0.64],
  ].forEach(([x, z, w, d, y]) => {
    const leaf = box("leaf", x, z, w, d, 0.02, materials.moss, y);
    leaf.rotation.y = 0.45;
    leaf.rotation.z = 0.2;
  });

  const lightBars = [
    box("light", -2.4, -2.35, 1.2, 0.04, 0.035, materials.light, 0.82),
    box("light", 0.85, -2.35, 1.4, 0.04, 0.035, materials.light, 0.82),
    box("light", 2.6, 0.32, 1.4, 0.04, 0.035, materials.light, 0.82),
    box("light", -2.7, 2.42, 1.4, 0.04, 0.035, materials.light, 0.82),
  ];

  const pathMaterial = new THREE.MeshStandardMaterial({
    color: 0x9d8060,
    emissive: 0x4c3321,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.68,
    roughness: 0.55,
  });

  const paths = [
    box("path", -0.9, -0.68, 4.3, 0.12, 0.025, pathMaterial, 0.1),
    box("path", -0.12, 0.45, 0.12, 2.1, 0.025, pathMaterial, 0.1),
    box("path", 1.55, 0.42, 2.8, 0.12, 0.025, pathMaterial, 0.1),
  ];

  const storageAccent = new THREE.MeshStandardMaterial({
    color: 0x3a625d,
    emissive: 0x19312e,
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.85,
    roughness: 0.64,
  });

  const storageBlocks = [
    box("storage-accent", -3.78, -0.15, 0.22, 2.4, 0.9, storageAccent),
    box("storage-accent", 3.78, 1.15, 0.22, 2.2, 0.9, storageAccent),
  ];

  const grid = new THREE.GridHelper(9.2, 18, 0x59645f, 0x293331);
  grid.position.y = -0.065;
  root.add(grid);

  let mode = "flow";
  let isZoomed = false;
  let wasDragged = false;
  const planSection = document.querySelector(".plan-section");
  const allAccents = [...paths, ...storageBlocks, ...lightBars];

  function applyMode(nextMode) {
    mode = nextMode;
    paths.forEach((item) => (item.visible = mode === "flow"));
    storageBlocks.forEach((item) => (item.visible = mode === "storage"));
    lightBars.forEach((item) => (item.visible = mode === "light"));

    const target = mode === "storage" ? 0.85 : 0.55;
    walls.forEach((wall) => {
      wall.scale.y = target / 0.72;
    });

    allAccents.forEach((item) => {
      item.scale.y = mode === "light" && item.name === "light" ? 1.8 : 1;
    });
  }

  document.querySelectorAll("[data-plan-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-plan-mode]").forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
      });
      applyMode(button.dataset.planMode);
    });
  });

  applyMode("flow");

  const drag = {
    active: false,
    lastX: 0,
    lastY: 0,
    targetRotX: -0.04,
    targetRotY: -0.34,
  };

  root.rotation.x = drag.targetRotX;
  root.rotation.y = drag.targetRotY;

  function togglePlanZoom() {
    isZoomed = !isZoomed;
    planSection.classList.toggle("is-expanded", isZoomed);
    document.body.classList.toggle("plan-expanded", isZoomed);
    window.setTimeout(resize, 220);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag.active = true;
    wasDragged = false;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!drag.active) return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    if (Math.abs(dx) + Math.abs(dy) > 4) wasDragged = true;
    drag.targetRotY += dx * 0.008;
    drag.targetRotX = Math.max(-0.46, Math.min(0.2, drag.targetRotX + dy * 0.005));
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
  });

  canvas.addEventListener("pointerup", (event) => {
    if (!drag.active) return;
    drag.active = false;
    canvas.releasePointerCapture(event.pointerId);
    if (!wasDragged) togglePlanZoom();
  });

  canvas.addEventListener("pointercancel", () => {
    drag.active = false;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isZoomed) togglePlanZoom();
  });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }

  window.addEventListener("resize", resize);
  resize();

  function animate(time) {
    const pulse = Math.sin(time * 0.0025) * 0.04 + 1;
    paths.forEach((item) => (item.scale.y = pulse));
    root.rotation.y += (drag.targetRotY - root.rotation.y) * 0.08;
    root.rotation.x += (drag.targetRotX - root.rotation.x) * 0.08;
    const targetCamera = isZoomed ? { x: 4.8, y: 7.2, z: 5.35 } : { x: 6.8, y: 8.4, z: 8.2 };
    camera.position.x += (targetCamera.x - camera.position.x) * 0.065;
    camera.position.y += (targetCamera.y - camera.position.y) * 0.065;
    camera.position.z += (targetCamera.z - camera.position.z) * 0.065;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

window.addEventListener("load", initFloorPlan);
