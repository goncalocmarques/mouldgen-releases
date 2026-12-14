(() => {
  "use strict";

  const REPO = "goncalocmarques/mouldgen-releases";
  const RELEASE_FALLBACK_URL = `https://github.com/${REPO}/releases/latest`;
  const API_LATEST_URL = `https://api.github.com/repos/${REPO}/releases/latest`;

  // ---------- OS Detection ----------
  function detectOS() {
    const ua = (navigator.userAgent || "").toLowerCase();
    const plat = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();
    if (plat.includes("win") || ua.includes("windows")) return "windows";
    return "macos";
  }

  const userOS = detectOS();
  const MAC_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.13-1.94 1-3.08-.97.04-2.14.65-2.83 1.46-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.17-.53 2.84-1.34z"/></svg>`;
  const WIN_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm8.5-1.3L21 2.8v8.7h-9.5V4.2ZM3 12.5h7.5v7.1L3 18.5v-6Zm8.5 0H21v8.7l-9.5-1.4v-7.3Z"/></svg>`;

  function applyOSDefaults() {
    const heroIcon = document.getElementById("hero-os-icon");
    const heroLabel = document.getElementById("hero-primary-label");
    const heroMeta = document.getElementById("hero-primary-meta");
    const altBtn = document.getElementById("hero-alt-btn");
    const altLabel = document.getElementById("hero-alt-label");

    if (userOS === "windows") {
      heroIcon.innerHTML = WIN_SVG;
      heroLabel.textContent = "Descarregar para Windows";
      heroMeta.textContent = "Windows 10/11";
      altLabel.textContent = "Também disponível para macOS";
      altBtn.href = "#card-macos";
      document.getElementById("card-windows")?.classList.add("recommended");
      document.getElementById("rec-windows")?.classList.remove("hidden");
    } else {
      heroIcon.innerHTML = MAC_SVG;
      heroLabel.textContent = "Descarregar para macOS";
      heroMeta.textContent = "Apple Silicon";
      altLabel.textContent = "Também disponível para Windows";
      altBtn.href = "#card-windows";
      document.getElementById("card-macos")?.classList.add("recommended");
      document.getElementById("rec-macos")?.classList.remove("hidden");
    }
  }

  // ---------- Subtle Magnetic Pull on Primary CTAs ----------
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.12;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });

  // ---------- Scroll Reveal ----------
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      revealObs.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal-up").forEach((el) => revealObs.observe(el));

  // ---------- Interactive Section Cutaway Wipe ----------
  function initCutaway() {
    const range = document.getElementById("cutaway-range");
    const overlay = document.getElementById("cutaway-overlay");
    const handle = document.getElementById("cutaway-handle");
    const readout = document.getElementById("cutaway-readout");
    const frame = document.getElementById("cutaway-box");
    if (!range || !overlay || !handle) return;

    function setSplit(pct) {
      const clamped = Math.max(6, Math.min(94, pct));
      overlay.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
      handle.style.left = `${clamped.toFixed(2)}%`;
      range.value = String(Math.round(clamped));
      if (readout) readout.textContent = `PLANO DE CORTE · ${Math.round(clamped)}%`;
    }

    let userInteracted = false;
    range.addEventListener("input", () => {
      userInteracted = true;
      setSplit(Number(range.value));
    });

    // Gentle one-time reveal sweep so visitors immediately notice the draggable plane
    const obs = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || userInteracted) return;
      obs.disconnect();
      const start = performance.now();
      const dur = 1600;
      function sweep(now) {
        if (userInteracted) return;
        const p = Math.min(1, (now - start) / dur);
        const val = 52 + Math.sin(p * Math.PI * 2) * 18 * (1 - p * 0.45);
        setSplit(val);
        if (p < 1) requestAnimationFrame(sweep);
        else setSplit(50);
      }
      requestAnimationFrame(sweep);
    }, { threshold: 0.4 });
    if (frame) obs.observe(frame);
    setSplit(52);
  }

  // ---------- Live Carbon & Resin Recipe Calculator (Exact moldgen Physics) ----------
  function initRecipeCalculator() {
    const volSlider = document.getElementById("vol-slider");
    const towSlider = document.getElementById("tow-slider");
    const volOut = document.getElementById("vol-out");
    const towOut = document.getElementById("tow-out");
    const presets = Array.from(document.querySelectorAll(".preset-btn"));

    const roMass = document.getElementById("ro-mass");
    const valChopped = document.getElementById("val-chopped");
    const valTow = document.getElementById("val-tow");
    const valTowM = document.getElementById("val-tow-m");
    const valResinMix = document.getElementById("val-resin-mix");
    const valResinPart = document.getElementById("val-resin-part");

    const barChopped = document.getElementById("bar-chopped");
    const barTow = document.getElementById("bar-tow");
    const barResin = document.getElementById("bar-resin");

    if (!volSlider || !towSlider) return;

    function update() {
      const vol = Number(volSlider.value);
      const towPct = Number(towSlider.value) / 100;

      // Exact moldgen recipe constants (verified against `moldgen recipe --volume 50`)
      const partMass = vol * 1.40;
      const totalFibre = partMass * 0.60;
      const resinPart = partMass * 0.40;
      const resinMix = resinPart * 1.875 + 5.0;
      const towMass = totalFibre * towPct;
      const choppedMass = totalFibre - towMass;
      const towMeters = towMass * 1.25; // 12.6 g -> 15.75 m

      volOut.textContent = `${vol} cm³`;
      towOut.textContent = `${Math.round(towPct * 100)}%`;

      roMass.textContent = `PESO ESTIMADO: ${partMass.toFixed(1)} g`;
      valChopped.textContent = `${choppedMass.toFixed(1)} g`;
      valTow.textContent = `${towMass.toFixed(1)} g`;
      valTowM.textContent = towMass > 0 ? `${towMeters.toFixed(1)} m de reforço` : "Apenas fibra picada";
      valResinMix.textContent = `${resinMix.toFixed(1)} g`;
      valResinPart.textContent = `${resinPart.toFixed(1)} g`;

      const chopShare = (choppedMass / partMass) * 100;
      const towShare = (towMass / partMass) * 100;
      const resShare = (resinPart / partMass) * 100;
      barChopped.style.width = `${chopShare.toFixed(1)}%`;
      barTow.style.width = `${towShare.toFixed(1)}%`;
      barResin.style.width = `${resShare.toFixed(1)}%`;
    }

    volSlider.addEventListener("input", () => {
      presets.forEach((b) => b.classList.remove("active"));
      update();
    });
    towSlider.addEventListener("input", () => {
      presets.forEach((b) => b.classList.remove("active"));
      update();
    });

    presets.forEach((btn) => {
      btn.addEventListener("click", () => {
        presets.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        volSlider.value = btn.dataset.vol;
        towSlider.value = btn.dataset.tow;
        update();
      });
    });

    update();
  }

  // ---------- Live GitHub Releases Integration ----------
  function formatMB(bytes) {
    if (!bytes) return "—";
    return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  }

  async function loadLatestRelease() {
    const navVer = document.getElementById("nav-version");
    const summary = document.getElementById("release-summary");
    const banner = document.getElementById("building-banner");

    try {
      const res = await fetch(API_LATEST_URL, { headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rel = await res.json();

      const tag = rel.tag_name || "v0.2";
      const pubDate = rel.published_at
        ? new Date(rel.published_at).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" })
        : "";
      const assets = Array.isArray(rel.assets) ? rel.assets : [];

      const macDmg = assets.find((a) => a.name.includes("macOS") && a.name.endsWith(".dmg"));
      const winExe = assets.find((a) => a.name.includes("Windows") && a.name.endsWith("Setup.exe"));

      if (navVer) navVer.textContent = tag;
      if (summary) summary.textContent = `Versão ${tag}${pubDate ? ` (${pubDate})` : ""} — pronta a instalar em macOS e Windows.`;

      if (macDmg) {
        document.getElementById("mac-filename").textContent = macDmg.name;
        document.getElementById("mac-ver").textContent = tag;
        document.getElementById("mac-size").textContent = formatMB(macDmg.size);
        document.getElementById("mac-download-btn").href = macDmg.browser_download_url;
      }

      if (winExe) {
        document.getElementById("win-filename").textContent = winExe.name;
        document.getElementById("win-ver").textContent = tag;
        document.getElementById("win-size").textContent = formatMB(winExe.size);
        document.getElementById("win-download-btn").href = winExe.browser_download_url;
      }

      const heroBtn = document.getElementById("hero-primary-btn");
      const heroMeta = document.getElementById("hero-primary-meta");
      if (userOS === "windows" && winExe) {
        heroBtn.href = winExe.browser_download_url;
        heroMeta.textContent = `${tag} · ${formatMB(winExe.size)}`;
      } else if (userOS !== "windows" && macDmg) {
        heroBtn.href = macDmg.browser_download_url;
        heroMeta.textContent = `${tag} · ${formatMB(macDmg.size)}`;
      }
    } catch {
      if (banner) banner.classList.remove("hidden");
      const macBtn = document.getElementById("mac-download-btn");
      const winBtn = document.getElementById("win-download-btn");
      if (macBtn) macBtn.href = RELEASE_FALLBACK_URL;
      if (winBtn) winBtn.href = RELEASE_FALLBACK_URL;
    }
  }

  // ---------- 3D Sculpted Motorsport Steering-Wheel & Press Mould Engine ----------
  function initPressCanvas() {
    const canvas = document.getElementById("press-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const scrubber = document.getElementById("press-scrubber");
    const playBtn = document.getElementById("press-play");
    const playIco = document.getElementById("press-play-ico");
    const pctLabel = document.getElementById("press-pct");
    const phaseReadout = document.getElementById("stage-phase-readout");
    const orbitCue = document.getElementById("orbit-cue");
    const phaseBtns = Array.from(document.querySelectorAll(".phase-btn"));

    const PHASE_NAMES = [
      "01 · CARREGAR FIBRA",
      "02 · FECHO & APERTO M5",
      "03 · PRENSA & RESPIROS",
      "04 · DESMOLDAGEM",
    ];
    const PHASE_TARGETS = [0.10, 0.38, 0.62, 0.88];

    let w = 620, h = 410, dpr = 1;
    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(280, Math.round(rect.width));
      h = Math.max(240, Math.round(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize);
    resize();

    let yaw = -0.58;
    let pitch = 0.50;
    let velYaw = 0;
    let dragging = false;
    let lastX = 0, lastY = 0;

    let playing = true;
    let timeline = 0.84; // 0..1 continuous press cycle
    let seekTarget = null;

    // Seed deterministic chopped carbon-fibre flakes
    const flakes = Array.from({ length: 34 }, (_, i) => {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 0.25 + ((i * 37) % 100) / 155;
      return {
        x: Math.cos(a) * r * 1.15,
        y: Math.sin(a) * r * 0.68,
        z0: 0.45 + ((i * 53) % 100) / 110,
        rot: a,
        size: 0.065 + (i % 4) * 0.014,
      };
    });

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      velYaw = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      if (orbitCue) orbitCue.style.opacity = "0";
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      velYaw = dx * 0.008;
      yaw += velYaw;
      pitch = Math.max(0.16, Math.min(1.22, pitch + dy * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });

    scrubber?.addEventListener("input", () => {
      playing = false;
      seekTarget = null;
      timeline = Number(scrubber.value) / 1000;
      syncControls();
    });

    playBtn?.addEventListener("click", () => {
      playing = !playing;
      seekTarget = null;
      syncControls();
    });

    phaseBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        playing = false;
        seekTarget = PHASE_TARGETS[Number(btn.dataset.phase)];
        syncControls();
      });
    });

    function currentPhaseIndex(t) {
      if (t < 0.25) return 0;
      if (t < 0.50) return 1;
      if (t < 0.74) return 2;
      return 3;
    }

    function syncControls() {
      const pIdx = currentPhaseIndex(timeline);
      phaseBtns.forEach((b, i) => b.classList.toggle("active", i === pIdx));
      if (phaseReadout) phaseReadout.textContent = PHASE_NAMES[pIdx];
      if (scrubber) scrubber.value = String(Math.round(timeline * 1000));
      if (pctLabel) pctLabel.textContent = `${Math.round(timeline * 100)}%`;
      if (playIco) playIco.textContent = playing ? "⏸" : "▶";
    }

    // ---------- Smooth 3D Mesh Builders (Lighting + Specular) ----------
    const LIGHT = normalize([0.45, 0.55, 0.85]);

    function normalize(v) {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }

    function shadeColor(rgb, n, specPower = 0) {
      const ndotl = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const ambient = 0.34;
      const diff = ambient + (1 - ambient) * ndotl;
      const spec = specPower > 0 ? Math.pow(Math.max(0, ndotl), specPower) * 48 : 0;
      const r = Math.min(255, Math.round(rgb[0] * diff + spec));
      const g = Math.min(255, Math.round(rgb[1] * diff + spec));
      const b = Math.min(255, Math.round(rgb[2] * diff + spec));
      return `rgb(${r},${g},${b})`;
    }

    function pushQuad(list, v0, v1, v2, v3, rgb, stroke, spec = 0) {
      const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
      const wx = v3[0] - v0[0], wy = v3[1] - v0[1], wz = v3[2] - v0[2];
      const n = normalize([uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]);
      list.push({ v: [v0, v1, v2, v3], n, rgb, stroke, spec });
    }

    // Extruded rounded-rectangle slab (chamfered industrial mould block)
    function addRoundedPrism(list, cx, cy, z0, z1, sx, sy, r, segs, rgb, stroke) {
      const hx = sx / 2 - r;
      const hy = sy / 2 - r;
      const ring = [];
      const corners = [
        [hx, hy, 0],
        [-hx, hy, Math.PI / 2],
        [-hx, -hy, Math.PI],
        [hx, -hy, (Math.PI * 3) / 2],
      ];
      for (const [ox, oy, a0] of corners) {
        for (let i = 0; i <= segs; i++) {
          const a = a0 + (i / segs) * (Math.PI / 2);
          ring.push([cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r]);
        }
      }
      const m = ring.length;
      for (let i = 0; i < m; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % m];
        pushQuad(list, [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], rgb, stroke, 10);
      }
      // Top & bottom cap via fan quads from center
      const topCenter = [cx, cy, z1];
      const botCenter = [cx, cy, z0];
      for (let i = 0; i < m; i += 2) {
        const p0 = ring[i];
        const p1 = ring[(i + 1) % m];
        const p2 = ring[(i + 2) % m];
        pushQuad(list, topCenter, [p0[0], p0[1], z1], [p1[0], p1[1], z1], [p2[0], p2[1], z1], rgb, null, 8);
        pushQuad(list, botCenter, [p2[0], p2[1], z0], [p1[0], p1[1], z0], [p0[0], p0[1], z0], rgb, null, 0);
      }
    }

    // Cylinder along X axis (for sliding M5 tie rods & DIN 9021 washers)
    function addCylX(list, x0, x1, cy, cz, rad, segs, rgb, stroke) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const y0 = cy + Math.cos(a0) * rad, z0 = cz + Math.sin(a0) * rad;
        const y1 = cy + Math.cos(a1) * rad, z1 = cz + Math.sin(a1) * rad;
        pushQuad(list, [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y0, z0], rgb, stroke, 18);
      }
    }

    // Sculpted GT Motorsport Steering Wheel (curved oval-D rim + hub + spokes)
    function addSteeringWheel(list, cz) {
      const wheelRgb = [46, 50, 58];
      const rimStroke = "rgba(227, 83, 15, 0.55)";
      const segs = 28;
      const rx = 0.88, ry = 0.56;
      const tubeR = 0.088;
      const ringSegs = 8;

      function rimPoint(t) {
        const a = t * Math.PI * 2;
        // Flat-bottom GT motorsport D-shape curve
        const x = Math.cos(a) * rx;
        let y = Math.sin(a) * ry;
        if (y < -0.34) y = -0.34 - (y + 0.34) * 0.25;
        return [x, y];
      }

      const frames = [];
      for (let i = 0; i < segs; i++) {
        const p = rimPoint(i / segs);
        const pn = rimPoint(((i + 1) % segs) / segs);
        const tx = pn[0] - p[0], ty = pn[1] - p[1];
        const len = Math.hypot(tx, ty) || 1;
        // Outward normal in XY
        const nx = ty / len, ny = -tx / len;
        // Thicker ergonomic grips at 3 and 9 o'clock
        const gripBoost = 1 + 0.32 * Math.pow(Math.abs(p[0] / rx), 3);
        const ring = [];
        for (let j = 0; j < ringSegs; j++) {
          const b = (j / ringSegs) * Math.PI * 2;
          const dr = Math.cos(b) * tubeR * gripBoost;
          const dz = Math.sin(b) * tubeR * 0.82;
          ring.push([p[0] + nx * dr, p[1] + ny * dr, cz + dz]);
        }
        frames.push(ring);
      }

      for (let i = 0; i < segs; i++) {
        const rA = frames[i];
        const rB = frames[(i + 1) % segs];
        for (let j = 0; j < ringSegs; j++) {
          const jn = (j + 1) % ringSegs;
          pushQuad(list, rA[j], rB[j], rB[jn], rA[jn], wheelRgb, j % 4 === 0 ? rimStroke : null, 24);
        }
      }

      // Central hub & horizontal spokes
      addRoundedPrism(list, 0, -0.02, cz - 0.065, cz + 0.075, 0.56, 0.42, 0.14, 3, [38, 41, 48], rimStroke);
      addRoundedPrism(list, -0.52, -0.02, cz - 0.045, cz + 0.045, 0.52, 0.15, 0.04, 2, [42, 46, 54], null);
      addRoundedPrism(list, 0.52, -0.02, cz - 0.045, cz + 0.045, 0.52, 0.15, 0.04, 2, [42, 46, 54], null);
      addRoundedPrism(list, 0, -0.24, cz - 0.045, cz + 0.045, 0.18, 0.34, 0.04, 2, [42, 46, 54], null);
    }

    function project(pt) {
      const [x, y, z] = pt;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);

      const rx = x * cy - y * sy;
      const ry0 = x * sy + y * cy;
      const rz = z * cp - ry0 * sp;
      const ry = z * sp + ry0 * cp;

      const scale = Math.min(w, h) * 0.72 / (4.3 - ry * 0.24);
      return [w / 2 + rx * scale, h / 2 - rz * scale + 12, ry];
    }

    function easeInOut(x) {
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    }

    let lastNow = performance.now();
    function render(now) {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!dragging) {
        velYaw *= 0.92;
        yaw += velYaw + dt * 0.18;
      }

      if (playing) {
        timeline = (timeline + dt * 0.075) % 1;
        syncControls();
      } else if (seekTarget !== null) {
        const diff = seekTarget - timeline;
        timeline += diff * Math.min(1, dt * 7);
        if (Math.abs(diff) < 0.003) {
          timeline = seekTarget;
          seekTarget = null;
        }
        syncControls();
      }

      // Compute mechanical kinematics from timeline (0..1)
      let pistonZ = 0.88;
      let splitGap = 0.22;
      let rodOffset = 0.52;
      let partZ = -0.10;
      let flakeDrop = 0;
      let bleedFlow = 0;

      if (timeline < 0.25) {
        // 01: Load chopped carbon flakes into open lower cavity
        const u = timeline / 0.25;
        flakeDrop = easeInOut(u);
        pistonZ = 0.94;
        splitGap = 0.24;
        rodOffset = 0.54;
        partZ = -0.16;
      } else if (timeline < 0.50) {
        // 02: Pistons descend & M5 tie rods slide in with DIN 9021 washers
        const u = easeInOut((timeline - 0.25) / 0.25);
        pistonZ = 0.94 - u * 0.76;
        splitGap = 0.24 * (1 - u);
        rodOffset = 0.54 * (1 - u);
        partZ = -0.12;
      } else if (timeline < 0.74) {
        // 03: Clamped under press — resin beads squeeze out radial & vertical vents
        const u = (timeline - 0.50) / 0.24;
        pistonZ = 0.18 - Math.sin(u * Math.PI) * 0.04;
        splitGap = 0;
        rodOffset = 0;
        partZ = -0.12;
        bleedFlow = Math.sin(u * Math.PI);
      } else {
        // 04: Rods retract, pistons lift & split, cured forged-carbon wheel rises cleanly
        const u = easeInOut((timeline - 0.74) / 0.26);
        rodOffset = u * 0.54;
        pistonZ = 0.18 + u * 0.76;
        splitGap = u * 0.26;
        partZ = -0.12 + u * 0.42;
      }

      ctx.clearRect(0, 0, w, h);

      // Soft studio contact shadow underneath mould
      const shCenter = project([0, 0, -0.58]);
      const grad = ctx.createRadialGradient(shCenter[0], shCenter[1], 10, shCenter[0], shCenter[1], Math.min(w, h) * 0.42);
      grad.addColorStop(0, "rgba(0,0,0,0.62)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(shCenter[0], shCenter[1], Math.min(w, h) * 0.42, Math.min(w, h) * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();

      const quads = [];

      // 1. Lower Split Mould Housing (left & right chamfered halves)
      const lowerRgb = [42, 118, 90];
      const lowerEdge = "rgba(130, 224, 184, 0.22)";
      const lowerSplit = splitGap * 0.25;
      addRoundedPrism(quads, -0.64 - lowerSplit, 0, -0.52, -0.04, 1.24, 1.56, 0.12, 3, lowerRgb, lowerEdge);
      addRoundedPrism(quads, 0.64 + lowerSplit, 0, -0.52, -0.04, 1.24, 1.56, 0.12, 3, [36, 104, 79], lowerEdge);

      // 2. Sliding M5 Tie Rods + Wide DIN 9021 Washers (front & back corners)
      const steelRgb = [176, 182, 194];
      const washerRgb = [227, 83, 15];
      for (const sy of [-0.58, 0.58]) {
        const rodLen = 2.68;
        const shift = rodOffset * 0.65;
        addCylX(quads, -rodLen / 2 - shift, -1.26 - shift, sy, -0.28, 0.038, 6, steelRgb, null);
        addCylX(quads, 1.26 + shift, rodLen / 2 + shift, sy, -0.28, 0.038, 6, steelRgb, null);
        // Wide washers seating against walls
        addCylX(quads, -1.32 - shift, -1.26 - shift, sy, -0.28, 0.095, 8, washerRgb, null);
        addCylX(quads, 1.26 + shift, 1.32 + shift, sy, -0.28, 0.095, 8, washerRgb, null);
      }

      // 3. Sculpted Forged Carbon Steering Wheel (or falling carbon flakes in Phase 01)
      if (timeline >= 0.20) {
        addSteeringWheel(quads, partZ);
      }

      // 4. Split Upper Compression Pistons (chamfered plates + lower plungers)
      const pARgb = [70, 122, 206];
      const pBRgb = [212, 108, 36];
      const pEdge = "rgba(255, 255, 255, 0.18)";
      addRoundedPrism(quads, -0.56 - splitGap * 0.5, 0, pistonZ, pistonZ + 0.20, 1.08, 1.36, 0.10, 3, pARgb, pEdge);
      addRoundedPrism(quads, -0.46 - splitGap * 0.5, 0, pistonZ - 0.18, pistonZ, 0.78, 0.88, 0.08, 2, [55, 98, 172], null);

      addRoundedPrism(quads, 0.56 + splitGap * 0.5, 0, pistonZ, pistonZ + 0.20, 1.08, 1.36, 0.10, 3, pBRgb, pEdge);
      addRoundedPrism(quads, 0.46 + splitGap * 0.5, 0, pistonZ - 0.18, pistonZ, 0.78, 0.88, 0.08, 2, [178, 86, 24], null);

      // Transform & backface-cull quads
      const screenQuads = [];
      for (const q of quads) {
        const p0 = project(q.v[0]);
        const p1 = project(q.v[1]);
        const p2 = project(q.v[2]);
        const p3 = project(q.v[3]);
        const cross = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);
        if (cross <= 0) continue;
        const depth = (p0[2] + p1[2] + p2[2] + p3[2]) * 0.25;
        screenQuads.push({
          pts: [p0, p1, p2, p3],
          fill: shadeColor(q.rgb, q.n, q.spec),
          stroke: q.stroke,
          depth,
        });
      }
      screenQuads.sort((a, b) => a.depth - b.depth);

      // Guide pin alignment hairlines when open
      if (pistonZ > 0.32) {
        ctx.save();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = "rgba(227, 83, 15, 0.34)";
        ctx.lineWidth = 1;
        for (const [gx, gy] of [[-1.02, -0.58], [1.02, -0.58], [-1.02, 0.58], [1.02, 0.58]]) {
          const a = project([gx, gy, -0.04]);
          const b = project([gx, gy, pistonZ]);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw shaded 3D mesh
      for (const q of screenQuads) {
        ctx.beginPath();
        ctx.moveTo(q.pts[0][0], q.pts[0][1]);
        ctx.lineTo(q.pts[1][0], q.pts[1][1]);
        ctx.lineTo(q.pts[2][0], q.pts[2][1]);
        ctx.lineTo(q.pts[3][0], q.pts[3][1]);
        ctx.closePath();
        ctx.fillStyle = q.fill;
        ctx.fill();
        if (q.stroke) {
          ctx.strokeStyle = q.stroke;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      // Animated Chopped Carbon Tow Flakes dropping into cavity during Phase 01
      if (timeline < 0.26) {
        const fade = timeline > 0.21 ? (0.26 - timeline) / 0.05 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        for (const f of flakes) {
          const z = f.z0 * (1 - flakeDrop) - 0.06 * flakeDrop;
          const p = project([f.x, f.y, z]);
          ctx.save();
          ctx.translate(p[0], p[1]);
          ctx.rotate(f.rot + flakeDrop * 1.4);
          ctx.fillStyle = "#2b2f38";
          ctx.strokeStyle = "#e3530f";
          ctx.lineWidth = 0.8;
          ctx.fillRect(-f.size * 58, -f.size * 22, f.size * 116, f.size * 44);
          ctx.strokeRect(-f.size * 58, -f.size * 22, f.size * 116, f.size * 44);
          ctx.restore();
        }
        ctx.restore();
      }

      // Animated Amber Epoxy Resin Beads squeezing out radial & vertical bleed channels in Phase 03
      if (bleedFlow > 0.02) {
        ctx.save();
        const dirs = [
          [-1.26, 0, -0.02, -0.22, 0],
          [1.26, 0, -0.02, 0.22, 0],
          [0, -0.78, -0.02, 0, -0.20],
          [0, 0.78, -0.02, 0, 0.20],
          [0, 0, pistonZ + 0.21, 0, 0],
        ];
        for (const [bx, by, bz, dx, dy] of dirs) {
          for (let k = 0; k < 3; k++) {
            const pT = ((now * 0.0018 + k * 0.33) % 1) * bleedFlow;
            const px = bx + dx * pT;
            const py = by + dy * pT;
            const pz = dx === 0 && dy === 0 ? bz + pT * 0.16 : bz;
            const sp = project([px, py, pz]);
            ctx.fillStyle = `rgba(242, 118, 34, ${(1 - pT * 0.65) * bleedFlow})`;
            ctx.beginPath();
            ctx.arc(sp[0], sp[1], 3.5 + (1 - pT) * 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      requestAnimationFrame(render);
    }

    syncControls();
    requestAnimationFrame(render);
  }

  applyOSDefaults();
  initCutaway();
  initRecipeCalculator();
  initPressCanvas();
  loadLatestRelease();
})();
