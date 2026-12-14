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
  const MAC_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.13-1.94 1-3.08-.97.04-2.14.65-2.83 1.46-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.17-.53 2.84-1.34z"/></svg>`;
  const WIN_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm8.5-1.3L21 2.8v8.7h-9.5V4.2ZM3 12.5h7.5v7.1L3 18.5v-6Zm8.5 0H21v8.7l-9.5-1.4v-7.3Z"/></svg>`;

  function applyOSDefaults() {
    const heroIcon = document.getElementById("hero-os-icon");
    const heroLabel = document.getElementById("hero-primary-label");
    const heroMeta = document.getElementById("hero-primary-meta");
    const altBtn = document.getElementById("hero-alt-btn");
    const altLabel = document.getElementById("hero-alt-label");
    const macBtn = document.getElementById("mac-download-btn");
    const winBtn = document.getElementById("win-download-btn");

    if (userOS === "windows") {
      heroIcon.innerHTML = WIN_SVG;
      heroLabel.textContent = "Download for Windows";
      heroMeta.textContent = "Windows x64";
      altLabel.textContent = "macOS Apple Silicon installer";
      altBtn.href = "#card-macos";
      document.getElementById("card-windows")?.classList.add("recommended");
      document.getElementById("rec-windows")?.classList.remove("hidden");
      winBtn?.classList.replace("btn-outline", "btn-solid");
      macBtn?.classList.replace("btn-solid", "btn-outline");
    } else {
      heroIcon.innerHTML = MAC_SVG;
      heroLabel.textContent = "Download for macOS";
      heroMeta.textContent = "Apple Silicon";
      altLabel.textContent = "Windows x64 installer";
      altBtn.href = "#card-windows";
      document.getElementById("card-macos")?.classList.add("recommended");
      document.getElementById("rec-macos")?.classList.remove("hidden");
    }
  }

  // ---------- Scroll Reveal ----------
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      revealObs.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal-up").forEach((el) => revealObs.observe(el));

  // ---------- Quantified Topological + Smart .3mf Slicing Panel ----------
  function initSavingsPanel() {
    // Grounded in real moldgen ASA compression-mould geometry + CoreXY layer-height-aware flow estimates:
    // "large" = measured 8-piece 625 cm³ benchmark (solid 10,168 cm³, lightened 9,201 cm³ -> −967 cm³ exact CAD void).
    // Smart .3mf: 0.10 mm + 6 walls + 100% infill in 4.5 mm cavity zone; 0.24 mm + 4 walls + 35% gyroid + combine infill elsewhere.
    const BENCHMARKS = {
      small: {
        removedVol: 195,
        solidGrams: 1240,
        solidHours: 42.6,
        lightGrams: 1070,
        lightHours: 38.4,
        smartGrams: 695,
        smartHours: 20.5,
        cadDesc: "0.10 mm · 6 walls",
        note: "*Volume removed (−195 cm³) is exact CAD geometry on a 2-piece brake lever mould. Print hours are CoreXY flow-model estimates; actual times depend on printer profile.",
      },
      medium: {
        removedVol: 485,
        solidGrams: 3470,
        solidHours: 119.2,
        lightGrams: 3047,
        lightHours: 107.1,
        smartGrams: 1960,
        smartHours: 55.8,
        cadDesc: "0.10 mm · 6 walls",
        note: "*Volume removed (−485 cm³) is exact CAD geometry on a 4-piece mirror housing mould. Print hours are CoreXY flow-model estimates; actual times depend on printer profile.",
      },
      large: {
        removedVol: 967,
        solidGrams: 8867,
        solidHours: 304.8,
        lightGrams: 8024,
        lightHours: 275.8,
        smartGrams: 5100,
        smartHours: 140.7,
        cadDesc: "0.10 mm · 6 walls",
        note: "*Volume removed (−967 cm³) is exact CAD geometry on an 8-piece ASA benchmark mould (625 cm³ part, 256 mm bed). Print hours are CoreXY flow-model estimates; actual times depend on printer acceleration and profile.",
      },
    };

    let scale = "large";
    let mode = "smart";

    const scaleBtns = Array.from(document.querySelectorAll("#scale-group .seg-btn"));
    const modeBtns = Array.from(document.querySelectorAll("#layer-group .seg-btn"));

    const elVol = document.getElementById("sav-vol");
    const elVolNote = document.getElementById("sav-vol-note");
    const elGrams = document.getElementById("sav-grams");
    const elSpools = document.getElementById("sav-spools");
    const elHours = document.getElementById("sav-hours");
    const elHoursNote = document.getElementById("sav-hours-note");
    const elCad = document.getElementById("sav-cad");
    const elSolidTxt = document.getElementById("cmp-solid-txt");
    const elOptLabel = document.getElementById("cmp-opt-label");
    const elOptTxt = document.getElementById("cmp-opt-txt");
    const elOptBar = document.getElementById("cmp-opt-bar");
    const elSavedBar = document.getElementById("cmp-saved-bar");
    const elFootnote = document.getElementById("sav-footnote");

    function render() {
      const b = BENCHMARKS[scale];
      const optGrams = mode === "smart" ? b.smartGrams : b.lightGrams;
      const optHours = mode === "smart" ? b.smartHours : b.lightHours;
      const savedGrams = b.solidGrams - optGrams;
      const savedHours = b.solidHours - optHours;
      const filPct = (savedGrams / b.solidGrams) * 100;
      const timePct = (savedHours / b.solidHours) * 100;

      elVol.textContent = `−${b.removedVol.toLocaleString("en-US")} cm³`;
      elVolNote.textContent = "Exact CAD volume cut (lightening pockets)";
      elGrams.textContent = `−${savedGrams.toLocaleString("en-US")} g`;
      elSpools.textContent = `−${filPct.toFixed(1)}% ASA vs solid 0.10 mm / 75%`;
      elHours.textContent = `−${timePct.toFixed(1)}%`;
      elHoursNote.textContent = `Typical CoreXY estimate (~${Math.round(savedHours)} h saved)`;
      elCad.textContent = mode === "smart" ? b.cadDesc : "Uniform 0.10 mm";

      elSolidTxt.textContent = `${b.solidGrams.toLocaleString("en-US")} g · ~${Math.round(b.solidHours)} h (est.)`;
      if (elOptLabel) {
        elOptLabel.textContent = mode === "smart"
          ? "Lightened + Smart .3mf (0.10 mm cavity / 0.24 mm body)"
          : "Lightened only (uniform 0.10 mm / 75% infill)";
      }
      elOptTxt.textContent = `${optGrams.toLocaleString("en-US")} g · ~${Math.round(optHours)} h (est.)`;
      elOptBar.style.width = `${(100 - timePct).toFixed(1)}%`;
      elSavedBar.style.width = `${timePct.toFixed(1)}%`;
      elFootnote.textContent = b.note;
    }

    scaleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        scale = btn.dataset.scale;
        scaleBtns.forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.layer;
        modeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    render();
  }

  // ---------- Interactive Section Cutaway Wipe ----------
  function initCutaway() {
    const range = document.getElementById("cutaway-range");
    const overlay = document.getElementById("cutaway-overlay");
    const handle = document.getElementById("cutaway-handle");
    const readout = document.getElementById("cutaway-readout");
    const frame = document.getElementById("cutaway-box");
    if (!range || !overlay || !handle) return;

    function setSplit(pct) {
      const clamped = Math.max(8, Math.min(92, pct));
      overlay.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
      handle.style.left = `${clamped.toFixed(2)}%`;
      range.value = String(Math.round(clamped));
      if (readout) readout.textContent = `SECTION PLANE · ${Math.round(clamped)}%`;
    }

    let userInteracted = false;
    range.addEventListener("input", () => {
      userInteracted = true;
      setSplit(Number(range.value));
    });

    const obs = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || userInteracted) return;
      obs.disconnect();
      const start = performance.now();
      const dur = 1500;
      function sweep(now) {
        if (userInteracted) return;
        const p = Math.min(1, (now - start) / dur);
        const val = 52 + Math.sin(p * Math.PI * 2) * 14 * (1 - p * 0.45);
        setSplit(val);
        if (p < 1) requestAnimationFrame(sweep);
        else setSplit(50);
      }
      requestAnimationFrame(sweep);
    }, { threshold: 0.4 });
    if (frame) obs.observe(frame);
    setSplit(52);
  }

  // ---------- Forged Carbon Recipe Calculator (Chopped Carbon + Epoxy Resin Only) ----------
  function initRecipeCalculator() {
    const volSlider = document.getElementById("vol-slider");
    const volOut = document.getElementById("vol-out");
    const presets = Array.from(document.querySelectorAll(".preset-btn"));

    const roMass = document.getElementById("ro-mass");
    const valFibre = document.getElementById("val-fibre");
    const valResinMix = document.getElementById("val-resin-mix");
    const valResinPart = document.getElementById("val-resin-part");
    const valPartMass = document.getElementById("val-part-mass");
    if (!volSlider) return;

    function update() {
      const vol = Number(volSlider.value);
      const partMass = vol * 1.40;
      const choppedFibre = partMass * 0.60;
      const resinPart = partMass * 0.40;
      const resinMix = resinPart * 1.875 + 5.0;

      volOut.textContent = `${vol} cm³`;
      roMass.textContent = `EST. PART MASS: ${partMass.toFixed(1)} g`;
      valFibre.textContent = `${choppedFibre.toFixed(1)} g`;
      valResinMix.textContent = `${resinMix.toFixed(1)} g`;
      valResinPart.textContent = `${resinPart.toFixed(1)} g`;
      valPartMass.textContent = `${partMass.toFixed(1)} g`;
    }

    volSlider.addEventListener("input", () => {
      presets.forEach((b) => b.classList.remove("active"));
      update();
    });

    presets.forEach((btn) => {
      btn.addEventListener("click", () => {
        presets.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        volSlider.value = btn.dataset.vol;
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

      const tag = rel.tag_name || "v0.2.1";
      const pubDate = rel.published_at
        ? new Date(rel.published_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        : "";
      const assets = Array.isArray(rel.assets) ? rel.assets : [];

      const macDmg = assets.find((a) => a.name.includes("macOS") && a.name.endsWith(".dmg"));
      const winExe = assets.find((a) => a.name.includes("Windows") && a.name.endsWith("Setup.exe"));

      if (navVer) navVer.textContent = tag;
      if (summary) summary.textContent = `Release ${tag}${pubDate ? ` (${pubDate})` : ""} — ready to install on macOS and Windows.`;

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

  // ---------- Sober Industrial 3D Bellcrank & Press Mould Engine ----------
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
      "01 · LOAD FIBRE",
      "02 · CLOSE & CLAMP",
      "03 · PRESS & BLEED",
      "04 · DEMOULD",
    ];
    const PHASE_TARGETS = [0.10, 0.38, 0.62, 0.88];

    let w = 600, h = 396, dpr = 1;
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
    let timeline = 0.88;
    let seekTarget = null;

    const flakes = Array.from({ length: 34 }, (_, i) => {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 0.24 + ((i * 37) % 100) / 155;
      return {
        x: Math.cos(a) * r * 1.12,
        y: Math.sin(a) * r * 0.66,
        z0: 0.45 + ((i * 53) % 100) / 110,
        rot: a,
        size: 0.062 + (i % 4) * 0.013,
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

    const LIGHT = normalize([0.45, 0.55, 0.85]);

    function normalize(v) {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }

    function shadeColor(rgb, n, specPower = 0) {
      const ndotl = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const ambient = 0.34;
      const diff = ambient + (1 - ambient) * ndotl;
      const spec = specPower > 0 ? Math.pow(Math.max(0, ndotl), specPower) * 44 : 0;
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

    function addCylX(list, x0, x1, cy, cz, rad, segs, rgb, stroke) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const y0 = cy + Math.cos(a0) * rad, z0 = cz + Math.sin(a0) * rad;
        const y1 = cy + Math.cos(a1) * rad, z1 = cz + Math.sin(a1) * rad;
        pushQuad(list, [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y0, z0], rgb, stroke, 18);
      }
    }

    function addCylZ(list, cx, cy, z0, z1, rad, segs, rgb, stroke) {
      const ring = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        ring.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
      }
      for (let i = 0; i < segs; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % segs];
        pushQuad(list, [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], rgb, stroke, 22);
      }
      const topC = [cx, cy, z1];
      const botC = [cx, cy, z0];
      for (let i = 0; i < segs; i += 2) {
        const p0 = ring[i];
        const p1 = ring[(i + 1) % segs];
        const p2 = ring[(i + 2) % segs];
        pushQuad(list, topC, [p0[0], p0[1], z1], [p1[0], p1[1], z1], [p2[0], p2[1], z1], rgb, null, 14);
        pushQuad(list, botC, [p2[0], p2[1], z0], [p1[0], p1[1], z0], [p0[0], p0[1], z0], rgb, null, 0);
      }
    }

    function addAngledBar(list, x0, y0, x1, y1, width, z0, z1, rgb, stroke) {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * (width / 2);
      const ny = (dx / len) * (width / 2);
      const ring = [
        [x0 - nx, y0 - ny],
        [x1 - nx, y1 - ny],
        [x1 + nx, y1 + ny],
        [x0 + nx, y0 + ny],
      ];
      for (let i = 0; i < 4; i++) {
        const a = ring[i], b = ring[(i + 1) % 4];
        pushQuad(list, [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], rgb, stroke, 16);
      }
      pushQuad(list, [ring[0][0], ring[0][1], z1], [ring[1][0], ring[1][1], z1], [ring[2][0], ring[2][1], z1], [ring[3][0], ring[3][1], z1], rgb, stroke, 22);
      pushQuad(list, [ring[3][0], ring[3][1], z0], [ring[2][0], ring[2][1], z0], [ring[1][0], ring[1][1], z0], [ring[0][0], ring[0][1], z0], rgb, null, 0);
    }

    // Forged-carbon 3-pivot suspension bellcrank (rocker arm)
    function addBellcrank(list, cz) {
      const carbonRgb = [36, 39, 45];
      const webRgb = [28, 31, 36];
      const collarRgb = [54, 58, 66];
      const edge = "rgba(218, 222, 230, 0.28)";

      const pA = [-0.74, -0.24]; // chassis pivot
      const pB = [0.74, -0.24];  // pushrod clevis
      const pC = [0.02, 0.44];   // damper mount

      // Sculpted structural forged-carbon arms connecting the three pivots
      addAngledBar(list, pA[0], pA[1], pB[0], pB[1], 0.26, cz - 0.065, cz + 0.065, carbonRgb, edge);
      addAngledBar(list, pA[0], pA[1], pC[0], pC[1], 0.24, cz - 0.065, cz + 0.065, carbonRgb, edge);
      addAngledBar(list, pB[0], pB[1], pC[0], pC[1], 0.24, cz - 0.065, cz + 0.065, carbonRgb, edge);

      // Recessed inner triangular stiffener web
      addRoundedPrism(list, 0.0, 0.02, cz - 0.038, cz + 0.038, 0.62, 0.40, 0.14, 2, webRgb, null);

      // Three bearing bosses + subtle metallic bearing collars
      addCylZ(list, pA[0], pA[1], cz - 0.095, cz + 0.095, 0.20, 12, carbonRgb, edge);
      addCylZ(list, pA[0], pA[1], cz + 0.095, cz + 0.108, 0.10, 10, collarRgb, null);

      addCylZ(list, pB[0], pB[1], cz - 0.09, cz + 0.09, 0.18, 12, carbonRgb, edge);
      addCylZ(list, pB[0], pB[1], cz + 0.09, cz + 0.102, 0.09, 10, collarRgb, null);

      addCylZ(list, pC[0], pC[1], cz - 0.09, cz + 0.09, 0.18, 12, carbonRgb, edge);
      addCylZ(list, pC[0], pC[1], cz + 0.09, cz + 0.102, 0.09, 10, collarRgb, null);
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
        yaw += velYaw + dt * 0.15;
      }

      if (playing) {
        timeline = (timeline + dt * 0.068) % 1;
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

      let pistonZ = 0.88;
      let splitGap = 0.22;
      let rodOffset = 0.52;
      let partZ = -0.10;
      let flakeDrop = 0;
      let bleedFlow = 0;

      if (timeline < 0.25) {
        const u = timeline / 0.25;
        flakeDrop = easeInOut(u);
        pistonZ = 0.94;
        splitGap = 0.24;
        rodOffset = 0.54;
        partZ = -0.16;
      } else if (timeline < 0.50) {
        const u = easeInOut((timeline - 0.25) / 0.25);
        pistonZ = 0.94 - u * 0.76;
        splitGap = 0.24 * (1 - u);
        rodOffset = 0.54 * (1 - u);
        partZ = -0.12;
      } else if (timeline < 0.74) {
        const u = (timeline - 0.50) / 0.24;
        pistonZ = 0.18 - Math.sin(u * Math.PI) * 0.04;
        splitGap = 0;
        rodOffset = 0;
        partZ = -0.12;
        bleedFlow = Math.sin(u * Math.PI);
      } else {
        const u = easeInOut((timeline - 0.74) / 0.26);
        rodOffset = u * 0.54;
        pistonZ = 0.18 + u * 0.76;
        splitGap = u * 0.26;
        partZ = -0.12 + u * 0.42;
      }

      ctx.clearRect(0, 0, w, h);

      // Soft contact shadow
      const shCenter = project([0, 0, -0.58]);
      const grad = ctx.createRadialGradient(shCenter[0], shCenter[1], 10, shCenter[0], shCenter[1], Math.min(w, h) * 0.42);
      grad.addColorStop(0, "rgba(0,0,0,0.62)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(shCenter[0], shCenter[1], Math.min(w, h) * 0.42, Math.min(w, h) * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();

      const quads = [];

      // Sober monochrome anodized/graphite industrial materials
      const lowerEdge = "rgba(255, 255, 255, 0.12)";
      const lowerSplit = splitGap * 0.25;
      addRoundedPrism(quads, -0.64 - lowerSplit, 0, -0.52, -0.04, 1.24, 1.56, 0.12, 3, [68, 73, 82], lowerEdge);
      addRoundedPrism(quads, 0.64 + lowerSplit, 0, -0.52, -0.04, 1.24, 1.56, 0.12, 3, [58, 63, 72], lowerEdge);

      // Brushed steel M5 tie rods + subtle copper-orange washers
      const steelRgb = [176, 182, 192];
      const washerRgb = [196, 86, 28];
      for (const sy of [-0.58, 0.58]) {
        const rodLen = 2.68;
        const shift = rodOffset * 0.65;
        addCylX(quads, -rodLen / 2 - shift, -1.26 - shift, sy, -0.28, 0.036, 6, steelRgb, null);
        addCylX(quads, 1.26 + shift, rodLen / 2 + shift, sy, -0.28, 0.036, 6, steelRgb, null);
        addCylX(quads, -1.32 - shift, -1.26 - shift, sy, -0.28, 0.092, 8, washerRgb, null);
        addCylX(quads, 1.26 + shift, 1.32 + shift, sy, -0.28, 0.092, 8, washerRgb, null);
      }

      if (timeline >= 0.20) {
        addBellcrank(quads, partZ);
      }

      // Matte silver-aluminium & dark slate split upper pistons
      const pEdge = "rgba(255, 255, 255, 0.16)";
      addRoundedPrism(quads, -0.56 - splitGap * 0.5, 0, pistonZ, pistonZ + 0.20, 1.08, 1.36, 0.10, 3, [146, 152, 162], pEdge);
      addRoundedPrism(quads, -0.46 - splitGap * 0.5, 0, pistonZ - 0.18, pistonZ, 0.78, 0.88, 0.08, 2, [118, 124, 134], null);

      addRoundedPrism(quads, 0.56 + splitGap * 0.5, 0, pistonZ, pistonZ + 0.20, 1.08, 1.36, 0.10, 3, [116, 122, 132], pEdge);
      addRoundedPrism(quads, 0.46 + splitGap * 0.5, 0, pistonZ - 0.18, pistonZ, 0.78, 0.88, 0.08, 2, [92, 98, 108], null);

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

      if (pistonZ > 0.32) {
        ctx.save();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = "rgba(200, 82, 20, 0.36)";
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
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // Chopped carbon flakes descending in Phase 01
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
          ctx.fillStyle = "#262930";
          ctx.strokeStyle = "rgba(218, 222, 230, 0.45)";
          ctx.lineWidth = 0.75;
          ctx.fillRect(-f.size * 56, -f.size * 20, f.size * 112, f.size * 40);
          ctx.strokeRect(-f.size * 56, -f.size * 20, f.size * 112, f.size * 40);
          ctx.restore();
        }
        ctx.restore();
      }

      // Subtle resin bleed beads in Phase 03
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
            const pT = ((now * 0.0017 + k * 0.33) % 1) * bleedFlow;
            const px = bx + dx * pT;
            const py = by + dy * pT;
            const pz = dx === 0 && dy === 0 ? bz + pT * 0.16 : bz;
            const sp = project([px, py, pz]);
            ctx.fillStyle = `rgba(216, 98, 34, ${(1 - pT * 0.65) * bleedFlow})`;
            ctx.beginPath();
            ctx.arc(sp[0], sp[1], 3.2 + (1 - pT) * 2.2, 0, Math.PI * 2);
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
  initSavingsPanel();
  initCutaway();
  initRecipeCalculator();
  initPressCanvas();
  loadLatestRelease();
})();
