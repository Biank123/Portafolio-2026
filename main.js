/* =========================================================
   Portafolio — scroll hacia adentro (eje Z), detalle de
   proyectos en túneles laterales y rastro de números.
   ========================================================= */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => window.innerWidth <= 720;
  const root = document.documentElement;

  /* ---------- Proyectos: tarjetas y detalles desde projects.js ---------- */

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

  function renderProjects() {
    const list = document.getElementById("project-list");
    const box = document.getElementById("details");
    const projects = window.PROJECTS || [];
    if (!list || !box) return;

    list.innerHTML = projects.map((p, i) => `
      <button class="project" type="button" data-open="${esc(p.id)}">
        <span class="project-id">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <span class="badges">
          <span class="badge">${esc(p.type)}</span>
          <span class="badge badge-alt">${esc(p.role)}</span>
        </span>
      </button>`).join("");

    box.innerHTML = projects.map((p, i) => {
      const images = p.images && p.images.length
        ? p.images.map((src) => `<figure class="shot"><img src="${esc(src)}" alt="Captura de ${esc(p.title)}" loading="lazy"></figure>`).join("")
        : `<figure class="shot shot-empty"><span>espacio para imágenes</span></figure>`;
      const links = [
        p.demo ? `<li><a href="${esc(p.demo)}" target="_blank" rel="noopener">Ver proyecto</a></li>` : "",
        p.repo ? `<li><a class="alt" href="${esc(p.repo)}" target="_blank" rel="noopener">Repositorio</a></li>` : "",
      ].join("");
      return `
      <article class="detail" data-detail="${esc(p.id)}" data-side="${i % 2 === 0 ? 1 : -1}" aria-hidden="true">
        <div class="card card-detail">
          <button class="back" type="button" data-close>← volver al recorrido</button>
          <p class="eyebrow">proyecto ${String(i + 1).padStart(2, "0")}</p>
          <h2 class="decode">${esc(p.title)}</h2>
          <ul class="meta">
            <li><span>tipo</span>${esc(p.type)}</li>
            <li><span>participación</span>${esc(p.role)}</li>
            <li><span>duración</span>${esc(p.time)}</li>
          </ul>
          <div class="gallery">${images}</div>
          <div class="detail-grid">
            <div>
              <h3>qué es</h3>
              <p>${esc(p.about)}</p>
              <h3>qué hice</h3>
              <ul class="bullets">${(p.did || []).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
            </div>
            <div>
              <h3>lo que aprendí</h3>
              <p>${esc(p.learned)}</p>
              <h3>stack</h3>
              <p class="tags">${(p.stack || []).map(esc).join(" · ")}</p>
            </div>
          </div>
          ${links ? `<ul class="links">${links}</ul>` : ""}
        </div>
      </article>`;
    }).join("");
  }
  renderProjects();

  const panels = Array.from(document.querySelectorAll(".panel"));
  const N = panels.length;
  const SPACING = 30; // distancia en Z entre secciones
  const PROJECTS_INDEX = Math.max(0, panels.findIndex((p) => p.id === "proyectos"));

  const details = {};
  document.querySelectorAll(".detail").forEach((el) => { details[el.dataset.detail] = el; });

  const $section = document.getElementById("section");
  const $counter = document.getElementById("counter");
  const $hint = document.getElementById("hint");
  const $nav = document.getElementById("nav");
  const $track = document.getElementById("track");
  const $photo = document.getElementById("photo");

  const pointer = { nx: 0, ny: 0 }; // posición normalizada (-1..1)

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp01 = (t) => Math.min(1, Math.max(0, t));

  /* ---------- Pista de scroll y navegación ---------- */

  for (let i = 0; i < N; i++) $track.appendChild(document.createElement("div"));

  const navButtons = panels.map((panel, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `<span>${panel.dataset.title}</span>`;
    btn.setAttribute("aria-label", `Ir a ${panel.dataset.title}`);
    btn.addEventListener("click", () => goTo(i));
    $nav.appendChild(btn);
    return btn;
  });

  function goTo(i, instant = false) {
    window.scrollTo({ top: i * window.innerHeight, behavior: instant || reduceMotion ? "auto" : "smooth" });
  }

  document.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      if (detail.open) closeDetail();
      goTo(Number(el.dataset.goto));
    });
  });

  /* ---------- Efectos de texto ---------- */

  const GLYPHS = "0123456789{}<>/=";
  const randGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

  // Guarda el texto original y lo vacía hasta que se muestre
  document.querySelectorAll(".type, .decode").forEach((el) => {
    el.dataset.text = el.textContent;
    if (!reduceMotion && !el.closest(".detail")) {
      el.textContent = el.classList.contains("decode") ? "" : " ";
    }
  });

  // Título que se "descifra" de izquierda a derecha
  function decode(el, duration = 800) {
    const text = el.dataset.text;
    if (reduceMotion) { el.textContent = text; return Promise.resolve(); }
    const start = performance.now();
    return new Promise((resolve) => {
      function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        const solved = Math.floor(text.length * t);
        let out = text.slice(0, solved);
        for (let i = solved; i < text.length; i++) out += text[i] === " " ? " " : randGlyph();
        el.textContent = out;
        if (t < 1) requestAnimationFrame(frame);
        else { el.textContent = text; resolve(); }
      }
      requestAnimationFrame(frame);
    });
  }

  // Texto escribiéndose letra a letra con cursor
  function typeText(el, speed = 14) {
    const text = el.dataset.text;
    const caret = document.createElement("span");
    caret.className = "caret";
    const node = document.createTextNode("");
    el.textContent = "";
    el.append(node, caret);
    const start = performance.now();
    return new Promise((resolve) => {
      function frame(now) {
        const count = Math.min(text.length, Math.floor((now - start) / speed));
        node.data = text.slice(0, count);
        if (count < text.length) requestAnimationFrame(frame);
        else { setTimeout(() => caret.remove(), 600); resolve(); }
      }
      requestAnimationFrame(frame);
    });
  }

  const played = new Set();
  async function playPanel(i) {
    if (played.has(i) || reduceMotion) return;
    played.add(i);
    const els = Array.from(panels[i].querySelectorAll(".decode, .type"));
    await Promise.all(els.filter((el) => el.classList.contains("decode")).map((el) => decode(el)));
    for (const el of els) {
      if (el.classList.contains("type")) await typeText(el);
    }
  }

  /* ---------- Detalle de proyecto (túnel lateral) ---------- */

  const detail = {
    el: null,      // detalle visible (también mientras se cierra)
    open: false,   // estado pedido
    side: 1,       // 1 derecha, -1 izquierda
    p: 0,          // avance lineal de la transición (0..1)
    pushed: false, // si agregamos una entrada al historial
    trigger: null, // botón que lo abrió, para devolver el foco
  };

  function openDetail(id, { push = true, trigger = null } = {}) {
    const el = details[id];
    if (!el || (detail.open && detail.el === el)) return;
    if (detail.el && detail.el !== el) {
      detail.el.classList.remove("is-open");
      detail.el.style.visibility = "hidden";
    }
    detail.el = el;
    detail.open = true;
    detail.side = Number(el.dataset.side) || 1;
    detail.trigger = trigger;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    el.scrollTop = 0;
    root.classList.add("is-detail");

    const title = el.querySelector(".decode");
    if (title) decode(title, 700);
    setTimeout(() => el.querySelector("[data-close]")?.focus({ preventScroll: true }), 500);

    if (push) {
      history.pushState({ detail: id }, "", `#proyecto-${id}`);
      detail.pushed = true;
    }
  }

  function closeDetail({ fromHistory = false } = {}) {
    if (!detail.open) return;
    // Si abrimos con pushState, retroceder en el historial para que "atrás" quede coherente
    if (!fromHistory && detail.pushed) {
      history.back(); // dispara popstate → closeDetail({ fromHistory: true })
      return;
    }
    detail.open = false;
    detail.pushed = false;
    detail.el.classList.remove("is-open");
    detail.el.setAttribute("aria-hidden", "true");
    root.classList.remove("is-detail");
    detail.trigger?.focus({ preventScroll: true });
  }

  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openDetail(btn.dataset.open, { trigger: btn }));
  });
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeDetail());
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && detail.open) closeDetail();
  });
  window.addEventListener("popstate", (e) => {
    const id = e.state && e.state.detail;
    if (id && details[id]) openDetail(id, { push: false });
    else closeDetail({ fromHistory: true });
  });

  /* ---------- Escena 3D ---------- */

  let hasThree = typeof window.THREE !== "undefined";
  let renderer, scene, camera, tunnel, dust;
  const shapes = [];
  const branchShapes = [];
  const branchGroups = [];
  const branchMats = []; // { mat, base } para atenuar los túneles laterales
  const GREEN = 0x5dffa4;
  const PURPLE = 0xb48cff;
  const TUNNEL_LEN = (N - 1) * SPACING + 80;
  const BRANCH_Z = 5 - PROJECTS_INDEX * SPACING - 9; // donde nacen los túneles laterales
  const BRANCH_X = 24;                               // hasta dónde viaja la cámara de lado
  const SIDES = 6, R = 7, RING_GAP = 2.5;

  function hexPoints(axis) {
    const pts = [];
    for (let s = 0; s <= SIDES; s++) {
      const a = (s / SIDES) * Math.PI * 2 + Math.PI / 6;
      const u = Math.cos(a) * R, v = Math.sin(a) * R;
      pts.push(axis === "z" ? new THREE.Vector3(u, v, 0) : new THREE.Vector3(0, v, u));
    }
    return pts;
  }

  if (hasThree) {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById("scene"), alpha: true, antialias: true,
      });
    } catch (err) {
      // Sin WebGL el sitio sigue funcionando, solo sin el túnel 3D
      console.warn("WebGL no disponible:", err);
      hasThree = false;
    }
  }

  if (hasThree) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x06030c, 6, 55);
    camera = new THREE.PerspectiveCamera(70, 1, 0.1, 140);
    camera.position.set(0, 0, 5);

    const matGreen = new THREE.LineBasicMaterial({ color: GREEN, transparent: true, opacity: 0.35 });
    const matPurple = new THREE.LineBasicMaterial({ color: PURPLE, transparent: true, opacity: 0.55 });

    // Túnel principal: anillos hexagonales alternando morado y verde
    tunnel = new THREE.Group();
    scene.add(tunnel);
    const ringGeo = new THREE.BufferGeometry().setFromPoints(hexPoints("z"));
    let k = 0;
    for (let z = 5; z > -TUNNEL_LEN; z -= RING_GAP, k++) {
      const ring = new THREE.Line(ringGeo, k % 3 === 0 ? matGreen : matPurple);
      ring.position.z = z;
      ring.rotation.z = z * 0.012;
      tunnel.add(ring);
    }
    const railPts = [];
    hexPoints("z").slice(0, SIDES).forEach((p) => {
      railPts.push(new THREE.Vector3(p.x, p.y, 5), new THREE.Vector3(p.x, p.y, -TUNNEL_LEN));
    });
    tunnel.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(railPts),
      new THREE.LineBasicMaterial({ color: PURPLE, transparent: true, opacity: 0.2 })
    ));

    // Túneles laterales para los detalles (derecha e izquierda), con materiales propios
    const branchMat = (color, base) => {
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: base });
      branchMats.push({ mat, base });
      return mat;
    };
    const bPurple = branchMat(PURPLE, 0.55);
    const bGreen = branchMat(GREEN, 0.35);
    const bRail = branchMat(GREEN, 0.18);
    const branchRingGeo = new THREE.BufferGeometry().setFromPoints(hexPoints("x"));
    [1, -1].forEach((side) => {
      const g = new THREE.Group();
      let j = 0;
      for (let x = R * 0.8; x < R + 70; x += RING_GAP, j++) {
        const ring = new THREE.Line(branchRingGeo, j % 3 === 0 ? bPurple : bGreen);
        ring.position.set(side * x, 0, BRANCH_Z);
        g.add(ring);
      }
      const rails = [];
      hexPoints("x").slice(0, SIDES).forEach((p) => {
        rails.push(
          new THREE.Vector3(side * R * 0.8, p.y, BRANCH_Z + p.z),
          new THREE.Vector3(side * (R + 70), p.y, BRANCH_Z + p.z)
        );
      });
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rails), bRail));
      const shapeMat = new THREE.MeshBasicMaterial({ color: PURPLE, wireframe: true, transparent: true, opacity: 0.3 });
      branchMats.push({ mat: shapeMat, base: 0.3 });
      const shape = new THREE.Mesh(new THREE.TorusKnotGeometry(1.6, 0.45, 120, 14), shapeMat);
      shape.position.set(side * (BRANCH_X + 14), 0, BRANCH_Z);
      branchShapes.push(shape);
      g.add(shape);
      scene.add(g);
      branchGroups.push(g);
    });

    // Partículas redondas flotando
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const dctx = dot.getContext("2d");
    const grad = dctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(255,255,255,0.6)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dot);

    const DUST = isMobile() ? 600 : 1400;
    const pos = new Float32Array(DUST * 3);
    const col = new Float32Array(DUST * 3);
    const cG = new THREE.Color(GREEN), cP = new THREE.Color(PURPLE);
    for (let i = 0; i < DUST; i++) {
      const r = 2.6 + Math.random() * 3.8, a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = 5 - Math.random() * TUNNEL_LEN;
      const c = Math.random() < 0.6 ? cP : cG;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dustGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      size: 0.08, map: dotTex, vertexColors: true,
      transparent: true, opacity: 0.85, depthWrite: false,
    }));
    scene.add(dust);

    // Una figura de alambre por sección
    const geos = [
      new THREE.IcosahedronGeometry(1.7, 1),
      new THREE.TorusKnotGeometry(1.1, 0.34, 110, 12),
      new THREE.OctahedronGeometry(1.8, 0),
      new THREE.TorusGeometry(1.4, 0.45, 12, 40),
      new THREE.DodecahedronGeometry(1.6, 0),
    ];
    for (let i = 0; i < N; i++) {
      const mesh = new THREE.Mesh(
        geos[i % geos.length],
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? PURPLE : GREEN,
          wireframe: true, transparent: true, opacity: 0.3,
        })
      );
      mesh.userData.side = i % 2 === 0 ? 1 : -1;
      mesh.position.z = -i * SPACING - 7;
      scene.add(mesh);
      shapes.push(mesh);
    }
  }

  function placeShapes() {
    shapes.forEach((m) => {
      if (isMobile()) m.position.set(m.userData.side * 1.4, 2.6, m.position.z);
      else m.position.set(m.userData.side * 4.2, 0.6, m.position.z);
    });
  }

  /* ---------- Lluvia suave + rastro del mouse ---------- */

  const mCanvas = document.getElementById("matrix");
  const ctx = mCanvas.getContext("2d");
  const tCanvas = document.getElementById("trail");
  const tctx = tCanvas.getContext("2d");
  let cols = [], COL_W = 26;
  const trail = [];

  function resetRain() {
    COL_W = isMobile() ? 24 : 26;
    const count = Math.ceil(window.innerWidth / COL_W);
    cols = Array.from({ length: count }, () => ({
      y: Math.random() * -window.innerHeight,
      speed: 30 + Math.random() * 60,
      active: Math.random() < 0.12,
      purple: Math.random() < 0.65,
    }));
  }

  // Un número por cada tramo recorrido; caen lento y cambian pocas veces para que se lean
  function spawnTrail(x, y) {
    trail.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 14,
      vy: 10 + Math.random() * 16,
      life: 1,
      decay: 0.55 + Math.random() * 0.3,
      size: 15 + Math.random() * 6,
      ch: String((Math.random() * 10) | 0),
      swap: 0.25 + Math.random() * 0.2, // segundos hasta cambiar de dígito
      purple: Math.random() < 0.5,
    });
    if (trail.length > 70) trail.splice(0, trail.length - 70);
  }

  let lastSpawn = { x: -999, y: -999 };
  function onMove(x, y) {
    pointer.nx = (x / window.innerWidth) * 2 - 1;
    pointer.ny = (y / window.innerHeight) * 2 - 1;
    const dx = x - lastSpawn.x, dy = y - lastSpawn.y;
    if (dx * dx + dy * dy > 34 * 34) {
      spawnTrail(x, y);
      lastSpawn = { x, y };
    }
  }
  window.addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    if (t) onMove(t.clientX, t.clientY);
  }, { passive: true });

  function drawMatrix(dt) {
    const w = window.innerWidth, h = window.innerHeight;

    // Desvanece hacia transparente para dejar ver el túnel debajo
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = `rgba(0,0,0,${reduceMotion ? 1 : 0.12})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";

    if (!reduceMotion) {
      ctx.font = `13px "JetBrains Mono", monospace`;
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        if (!c.active) continue;
        c.y += c.speed * dt;
        ctx.fillStyle = c.purple ? "rgba(180,140,255,0.2)" : "rgba(93,255,164,0.16)";
        ctx.fillText(randGlyph(), i * COL_W, c.y);
        if (c.y > h + 20) {
          c.y = Math.random() * -200;
          c.active = Math.random() < 0.15;
        }
      }
      if (Math.random() < 0.03) {
        const c = cols[(Math.random() * cols.length) | 0];
        if (c && !c.active) { c.active = true; c.y = -20; }
      }
    }

    // El rastro va en su propio lienzo y se limpia cada cuadro: dígitos nítidos, sin estela
    tctx.clearRect(0, 0, w, h);
    for (let i = trail.length - 1; i >= 0; i--) {
      const p = trail[i];
      p.life -= p.decay * dt;
      if (p.life <= 0) { trail.splice(i, 1); continue; }
      p.y += p.vy * dt;
      p.swap -= dt;
      if (p.swap <= 0) {
        p.ch = String((Math.random() * 10) | 0);
        p.swap = 0.25 + Math.random() * 0.2;
      }
      tctx.font = `700 ${p.size}px "JetBrains Mono", monospace`;
      tctx.fillStyle = p.life > 0.85
        ? `rgba(245,240,255,${p.life})`
        : p.purple ? `rgba(180,140,255,${p.life})` : `rgba(93,255,164,${p.life})`;
      tctx.fillText(p.ch, p.x, p.y);
    }
  }

  /* ---------- Tamaño ---------- */

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mCanvas.width = w * dpr;
    mCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tCanvas.width = w * dpr;
    tCanvas.height = h * dpr;
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    resetRain();
    if (hasThree) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = isMobile() ? 82 : 70;
      camera.updateProjectionMatrix();
      placeShapes();
    }
  }
  window.addEventListener("resize", resize);
  resize();

  /* ---------- Bucle principal ---------- */

  let progress = 0; // suavizado: 0 = inicio, N-1 = última sección
  let current = -1;
  let last = null;
  const look = hasThree ? new THREE.Vector3() : null;

  function readScroll() {
    return Math.min(N - 1, Math.max(0, window.scrollY / window.innerHeight));
  }

  function updateDom(de) {
    // de: avance suavizado de la transición al detalle (0..1)
    const side = detail.side;

    panels.forEach((panel, i) => {
      const d = progress - i; // <0: está adelante, >0: ya la pasaste
      if (d < -1 || d > 1 || de > 0.98) {
        panel.style.visibility = "hidden";
        panel.classList.remove("is-active");
        return;
      }
      const opacity = Math.max(0, 1 - Math.abs(d) * 1.7) * (1 - de);
      const scale = d < 0 ? 1 + d * 0.55 : 1 + d * 2.4;
      panel.style.visibility = opacity > 0.01 ? "visible" : "hidden";
      panel.style.opacity = opacity.toFixed(3);
      panel.style.transform = `translateX(${(-side * de * 35).toFixed(2)}vw) scale(${scale.toFixed(4)})`;
      panel.classList.toggle("is-active", Math.abs(d) < 0.3 && !detail.open);
      if (Math.abs(d) < 0.25) playPanel(i);
    });

    if (detail.el) {
      const el = detail.el;
      el.style.visibility = de > 0.01 ? "visible" : "hidden";
      el.style.opacity = de.toFixed(3);
      el.style.transform = `translateX(${(side * (1 - de) * 35).toFixed(2)}vw) scale(${(0.92 + 0.08 * de).toFixed(4)})`;
      if (!detail.open && de <= 0.001) detail.el = null;
    }

    const idx = Math.round(progress);
    if (idx !== current) {
      current = idx;
      navButtons.forEach((b, i) => b.classList.toggle("is-active", i === idx));
      $counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
    }
    $section.textContent = detail.open && detail.el
      ? `proyectos › ${detail.el.querySelector("h2").dataset.text}`
      : panels[idx].dataset.title;
    if (progress > 0.05) $hint.classList.add("is-hidden");

    $photo.style.setProperty("--zoom", (1 + progress * 0.08 + de * 0.06).toFixed(4));
    $photo.style.setProperty("--shift", `${(-side * de * 8).toFixed(2)}vw`);
  }

  function tick(now) {
    // la referencia se toma del primer cuadro, así dt nunca arranca desfasado
    if (last === null) last = now;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;

    // El scroll solo se lee fuera del detalle (ahí queda bloqueado)
    if (!detail.open) {
      const target = readScroll();
      progress += (target - progress) * (reduceMotion ? 1 : Math.min(1, dt * 7));
      if (Math.abs(target - progress) < 0.0005) progress = target;
    }

    // Transición lineal de 1.1 s hacia/desde el detalle
    const speed = reduceMotion ? 100 : 1 / 1.1;
    detail.p = clamp01(detail.p + (detail.open ? 1 : -1) * speed * dt);
    const de = ease(detail.p);

    updateDom(de);
    drawMatrix(dt);

    if (hasThree) {
      const t = now / 1000;
      const side = detail.side;
      const parallax = 1 - de * 0.7;

      // Posición en el recorrido principal
      const mainZ = 5 - progress * SPACING;
      // Primero avanza hacia la bifurcación y luego gira de lado
      const ez = ease(clamp01(detail.p * 1.6));
      const ex = ease(clamp01((detail.p - 0.2) / 0.8));
      const baseZ = mainZ + (BRANCH_Z - mainZ) * ez;
      const baseX = side * BRANCH_X * ex;

      const targetX = baseX + pointer.nx * 0.8 * parallax;
      const targetY = -pointer.ny * 0.5 * parallax;
      camera.position.x += (targetX - camera.position.x) * Math.min(1, dt * 6);
      camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 2.5);
      camera.position.z = baseZ;

      // Mira hacia adelante (−Z) o hacia el lado (±X) según la transición
      const turn = ease(clamp01(detail.p * 1.25));
      const fx = side * turn, fz = -(1 - turn);
      const len = Math.hypot(fx, fz) || 1;
      look.set(
        camera.position.x + (fx / len) * 10 + (1 - turn) * -camera.position.x * 0.7,
        camera.position.y * 0.3,
        camera.position.z + (fz / len) * 10
      );
      camera.lookAt(look);

      // Los túneles laterales solo se insinúan cerca de "proyectos" y se encienden al entrar
      const near = clamp01(1 - Math.abs(progress - PROJECTS_INDEX) * 1.2);
      const branchAlpha = Math.max(near * 0.3, de);
      branchMats.forEach(({ mat, base }) => { mat.opacity = base * branchAlpha; });
      branchGroups.forEach((g) => { g.visible = branchAlpha > 0.01; });

      if (!reduceMotion) {
        tunnel.rotation.z = t * 0.03 + progress * 0.25;
        dust.rotation.z = -t * 0.02;
        shapes.forEach((m, i) => {
          m.rotation.x = t * 0.25 + i;
          m.rotation.y = t * 0.35 + i;
        });
        branchShapes.forEach((m) => {
          m.rotation.x = t * 0.3;
          m.rotation.z = t * 0.2;
        });
      }
      renderer.render(scene, camera);
    }

    requestAnimationFrame(tick);
  }

  progress = readScroll();

  // Si se entra con un enlace directo a un proyecto (#proyecto-salmon)
  const m = location.hash.match(/^#proyecto-(.+)$/);
  if (m && details[m[1]]) {
    history.replaceState(null, "", location.pathname + location.search);
    goTo(PROJECTS_INDEX, true);
    progress = PROJECTS_INDEX;
    played.add(PROJECTS_INDEX);
    panels[PROJECTS_INDEX].querySelectorAll(".type, .decode").forEach((el) => { el.textContent = el.dataset.text; });
    openDetail(m[1]);
  } else if (location.hash) {
    // Enlace directo a una sección (#stack, #proyectos…)
    const i = panels.findIndex((p) => `#${p.id}` === location.hash);
    if (i > 0) {
      goTo(i, true);
      progress = i;
    }
  }

  requestAnimationFrame(tick);
})();
