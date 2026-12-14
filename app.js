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
    if (plat.includes("mac") || ua.includes("mac os") || ua.includes("macintosh")) return "macos";
    return "macos";
  }

  const userOS = detectOS();
  const MAC_SVG = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.13-1.94 1-3.08-.97.04-2.14.65-2.83 1.46-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.17-.53 2.84-1.34z"/></svg>`;
  const WIN_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm8.5-1.3L21 2.8v8.7h-9.5V4.2ZM3 12.5h7.5v7.1L3 18.5v-6Zm8.5 0H21v8.7l-9.5-1.4v-7.3Z"/></svg>`;

  function applyOSDefaults() {
    const heroBtn = document.getElementById("hero-primary-btn");
    const heroIcon = document.getElementById("hero-os-icon");
    const heroLabel = document.getElementById("hero-primary-label");
    const heroMeta = document.getElementById("hero-primary-meta");
    const altBtn = document.getElementById("hero-alt-btn");
    const altLabel = document.getElementById("hero-alt-label");

    if (userOS === "windows") {
      heroIcon.innerHTML = WIN_SVG;
      heroLabel.textContent = "Descarregar para Windows";
      heroMeta.textContent = "x64 · Setup.exe";
      altLabel.textContent = "Versão macOS (.dmg)";
      altBtn.href = "#card-macos";
      document.getElementById("card-windows")?.classList.add("recommended");
      document.getElementById("rec-windows")?.classList.remove("hidden");
      activateInstallTab("windows");
    } else {
      heroIcon.innerHTML = MAC_SVG;
      heroLabel.textContent = "Descarregar para macOS";
      heroMeta.textContent = "Apple Silicon · .dmg";
      altLabel.textContent = "Versão Windows (.exe)";
      altBtn.href = "#card-windows";
      document.getElementById("card-macos")?.classList.add("recommended");
      document.getElementById("rec-macos")?.classList.remove("hidden");
      activateInstallTab("macos");
    }
    heroBtn.href = "#download";
  }

  // ---------- Pointer Glow Tracking ----------
  document.querySelectorAll("[data-glow]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
  });

  // ---------- Scroll Reveal & Animated Counters ----------
  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    const target = Number(el.dataset.target || "0");
    if (target === 0) {
      el.textContent = "0";
      return;
    }
    const start = performance.now();
    const duration = 950;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      entry.target.querySelectorAll(".counter").forEach(animateCounter);
      revealObs.unobserve(entry.target);
    });
  }, { threshold: 0.14 });

  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  // ---------- Pipeline Stepper ----------
  const STEP_META = [
    {
      tag: "STAGE 01 // CAD_INSPECT",
      caption: "Analisa automaticamente a geometria 3D, extrai o volume da peça e prepara os vetores de desmoldagem.",
    },
    {
      tag: "STAGE 02 // AUTO_PARTITION",
      caption: "Gera a cavidade inferior e os pistões segmentados com partição limpa, pronta para qualquer prato de impressora.",
    },
    {
      tag: "STAGE 03 // BLEED_&_WASHER_SEATS",
      caption: "Fura alojamentos DIN 9021 com paredes ≥ 4.8 mm, corta canais de resina (4×2 mm e Ø5 mm) e aligeira blocos.",
    },
    {
      tag: "STAGE 04 // EXPORT_&_RECIPE",
      caption: "Exporta STEP e 3MF validados a 100% junto com a receita exata em gramas de fibra picada, resina e endurecedor.",
    },
  ];

  const stepButtons = Array.from(document.querySelectorAll(".step-item"));
  const svgLayers = Array.from(document.querySelectorAll(".svg-layer"));
  const pvTag = document.getElementById("pv-tag");
  const pvCaption = document.getElementById("pv-caption");
  let activeStep = 0;
  let stepTimer = null;

  function setPipelineStep(idx, userClicked = false) {
    activeStep = idx % STEP_META.length;
    stepButtons.forEach((btn, i) => {
      const on = i === activeStep;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    svgLayers.forEach((layer, i) => layer.classList.toggle("active", i === activeStep));
    pvTag.textContent = STEP_META[activeStep].tag;
    pvCaption.textContent = STEP_META[activeStep].caption;
    if (userClicked && stepTimer) {
      clearInterval(stepTimer);
      stepTimer = setInterval(() => setPipelineStep(activeStep + 1), 5200);
    }
  }

  stepButtons.forEach((btn, i) => {
    btn.addEventListener("click", () => setPipelineStep(i, true));
  });
  stepTimer = setInterval(() => setPipelineStep(activeStep + 1), 5200);

  // ---------- Install Tabs ----------
  function activateInstallTab(os) {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.osTab === os;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".tab-pane").forEach((p) => {
      p.classList.toggle("active", p.dataset.osPane === os);
    });
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => activateInstallTab(btn.dataset.osTab));
  });

  // ---------- Copy SHA-256 ----------
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const el = document.getElementById(btn.dataset.copyTarget);
      const val = el?.dataset.fullSha || el?.textContent || "";
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const orig = btn.textContent;
        btn.textContent = "Copiado!";
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch {
        /* clipboard blocked */
      }
    });
  });

  // ---------- Live GitHub Releases Integration ----------
  function formatMB(bytes) {
    if (!bytes) return "— MB";
    return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  }

  async function loadLatestRelease() {
    const navVer = document.querySelector("#nav-version .ver-text");
    const heroMeta = document.getElementById("hero-release-meta");
    const summary = document.getElementById("release-summary");
    const buildingBanner = document.getElementById("building-banner");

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
      if (heroMeta) heroMeta.textContent = `${tag}${pubDate ? ` · ${pubDate}` : ""}`;
      if (summary) summary.textContent = `Versão mais recente: ${tag}${pubDate ? ` (publicada a ${pubDate})` : ""}. Cython nativo + verificação SHA-256.`;

      if (macDmg) {
        document.getElementById("mac-filename").textContent = macDmg.name;
        document.getElementById("mac-size").textContent = formatMB(macDmg.size);
        document.getElementById("mac-download-btn").href = macDmg.browser_download_url;
        const sha = (macDmg.digest || "").replace(/^sha256:/, "");
        if (sha) {
          const code = document.getElementById("mac-sha");
          code.textContent = `${sha.slice(0, 18)}…${sha.slice(-10)}`;
          code.dataset.fullSha = sha;
          document.querySelector('[data-copy-target="mac-sha"]')?.classList.remove("hidden");
        }
      }

      if (winExe) {
        document.getElementById("win-filename").textContent = winExe.name;
        document.getElementById("win-size").textContent = formatMB(winExe.size);
        document.getElementById("win-download-btn").href = winExe.browser_download_url;
        const sha = (winExe.digest || "").replace(/^sha256:/, "");
        if (sha) {
          const code = document.getElementById("win-sha");
          code.textContent = `${sha.slice(0, 18)}…${sha.slice(-10)}`;
          code.dataset.fullSha = sha;
          document.querySelector('[data-copy-target="win-sha"]')?.classList.remove("hidden");
        }
      }

      const heroBtn = document.getElementById("hero-primary-btn");
      const heroMetaChip = document.getElementById("hero-primary-meta");
      if (userOS === "windows" && winExe) {
        heroBtn.href = winExe.browser_download_url;
        heroMetaChip.textContent = `${tag} · ${formatMB(winExe.size)}`;
      } else if (userOS !== "windows" && macDmg) {
        heroBtn.href = macDmg.browser_download_url;
        heroMetaChip.textContent = `${tag} · ${formatMB(macDmg.size)}`;
      }

      const rnTag = document.getElementById("rn-version-tag");
      const rnDate = document.getElementById("rn-date");
      const rnBody = document.getElementById("rn-body");
      if (rnTag) rnTag.textContent = `RELEASE NOTES · ${tag}`;
      if (rnDate) rnDate.textContent = pubDate;
      if (rnBody && rel.body) rnBody.textContent = rel.body;
    } catch {
      if (heroMeta) heroMeta.textContent = "Canal de releases GitHub pronto";
      if (summary) summary.textContent = "Builds automáticos para macOS (.dmg) e Windows (.exe) via GitHub Releases.";
      if (buildingBanner) buildingBanner.classList.remove("hidden");
      const macBtn = document.getElementById("mac-download-btn");
      const winBtn = document.getElementById("win-download-btn");
      if (macBtn) macBtn.href = RELEASE_FALLBACK_URL;
      if (winBtn) winBtn.href = RELEASE_FALLBACK_URL;
    }
  }

  // ---------- 3D Interactive Exploded Mould Canvas ----------
  function initMouldCanvas() {
    const canvas = document.getElementById("mould-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const slider = document.getElementById("explode-slider");
    const toggleBtn = document.getElementById("explode-toggle");
    const toggleIcon = document.getElementById("explode-toggle-icon");
    const toggleText = document.getElementById("explode-toggle-text");
    const snapBtn = document.getElementById("explode-snap");
    const stateLabel = document.getElementById("vp-state-label");
    const dragHint = document.getElementById("drag-hint");

    let w = 600, h = 390, dpr = 1;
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

    let yaw = -0.62;
    let pitch = 0.48;
    let dragging = false;
    let lastX = 0, lastY = 0;
    let autoPlay = true;
    let explode = 0.58;
    let targetExplode = null;
    let tPhase = 0.9;

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      if (dragHint) dragHint.style.opacity = "0";
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.0085;
      pitch = Math.max(0.12, Math.min(1.25, pitch + (e.clientY - lastY) * 0.0065));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });

    slider?.addEventListener("input", () => {
      autoPlay = false;
      targetExplode = null;
      explode = Number(slider.value) / 100;
      syncUI();
    });

    toggleBtn?.addEventListener("click", () => {
      autoPlay = !autoPlay;
      targetExplode = null;
      syncUI();
    });

    snapBtn?.addEventListener("click", () => {
      autoPlay = false;
      targetExplode = explode > 0.5 ? 0.0 : 0.92;
      syncUI();
    });

    function syncUI() {
      if (toggleIcon) toggleIcon.textContent = autoPlay ? "⏸" : "▶";
      if (toggleText) toggleText.textContent = autoPlay ? "Pausar ciclo" : "Animar ciclo";
      if (slider) slider.value = String(Math.round(explode * 100));
      if (stateLabel) stateLabel.textContent = `EXPLOSÃO: ${Math.round(explode * 100)}%`;
    }

    function makeBox(cx, cy, cz, sx, sy, sz, palette, extra = {}) {
      const hx = sx / 2, hy = sy / 2, hz = sz / 2;
      const v = [
        [cx - hx, cy - hy, cz - hz],
        [cx + hx, cy - hy, cz - hz],
        [cx + hx, cy + hy, cz - hz],
        [cx - hx, cy + hy, cz - hz],
        [cx - hx, cy - hy, cz + hz],
        [cx + hx, cy - hy, cz + hz],
        [cx + hx, cy + hy, cz + hz],
        [cx - hx, cy + hy, cz + hz],
      ];
      // Faces: top(+z), bottom(-z), front(+y), back(-y), right(+x), left(-x)
      const faces = [
        { idx: [4, 5, 6, 7], n: [0, 0, 1], shade: palette.top },
        { idx: [3, 2, 1, 0], n: [0, 0, -1], shade: palette.side },
        { idx: [7, 6, 2, 3], n: [0, 1, 0], shade: palette.front },
        { idx: [0, 1, 5, 4], n: [0, -1, 0], shade: palette.side },
        { idx: [1, 2, 6, 5], n: [1, 0, 0], shade: palette.right || palette.front },
        { idx: [4, 7, 3, 0], n: [-1, 0, 0], shade: palette.side },
      ];
      return { verts: v, faces, edge: palette.edge, ...extra };
    }

    function project(pt) {
      const [x, y, z] = pt;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);

      const rx = x * cy - y * sy;
      const ry0 = x * sy + y * cy;
      const rz = z * cp - ry0 * sp;
      const ry = z * sp + ry0 * cp;

      const scale = Math.min(w, h) * 0.72 / (4.4 - ry * 0.25);
      return [w / 2 + rx * scale, h / 2 - rz * scale + 10, ry];
    }

    let lastTime = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!dragging) yaw += dt * 0.22;
      if (autoPlay) {
        tPhase += dt * 0.9;
        explode = 0.5 + 0.45 * Math.sin(tPhase);
        syncUI();
      } else if (targetExplode !== null) {
        explode += (targetExplode - explode) * Math.min(1, dt * 8);
        if (Math.abs(targetExplode - explode) < 0.005) {
          explode = targetExplode;
          targetExplode = null;
        }
        syncUI();
      }

      ctx.clearRect(0, 0, w, h);

      // Subtle floor reference grid ring
      const baseZ = -0.35 - explode * 0.35;
      const partZ = 0.05;
      const pistonZ = 0.48 + explode * 0.72;
      const splitGap = explode * 0.22;

      const basePal = {
        top: "#298c64",
        front: "#1e6b4c",
        right: "#247d59",
        side: "#154f38",
        edge: "rgba(130, 240, 190, 0.38)",
      };
      const pocketPal = {
        top: "#154f38",
        front: "#0f3827",
        right: "#12422f",
        side: "#0b291d",
        edge: "rgba(130, 240, 190, 0.25)",
      };
      const partPal = {
        top: "#2b2f3a",
        front: "#1c1f27",
        right: "#232732",
        side: "#13151b",
        edge: "#f08a24",
      };
      const pistonAPal = {
        top: "#4e8be6",
        front: "#3668b8",
        right: "#4079d1",
        side: "#264d8c",
        edge: "rgba(175, 212, 255, 0.45)",
      };
      const pistonBPal = {
        top: "#d97a26",
        front: "#a85a17",
        right: "#bf691e",
        side: "#7d400e",
        edge: "rgba(255, 200, 145, 0.45)",
      };

      const flowPulse = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.003));
      const bleedPal = {
        top: `rgba(255, 165, 65, ${0.75 + 0.25 * flowPulse})`,
        front: "#e5780f",
        right: "#f08a24",
        side: "#b35506",
        edge: "#ffd099",
      };

      const meshes = [
        // Lower mould base (4 outer wall frames + floor)
        makeBox(0, 0, baseZ - 0.14, 2.35, 1.48, 0.22, basePal),
        makeBox(-0.98, 0, baseZ + 0.14, 0.38, 1.48, 0.34, basePal),
        makeBox(0.98, 0, baseZ + 0.14, 0.38, 1.48, 0.34, basePal),
        makeBox(0, -0.58, baseZ + 0.14, 1.58, 0.32, 0.34, basePal),
        makeBox(0, 0.58, baseZ + 0.14, 1.58, 0.32, 0.34, basePal),
        // Lightening pocket recess cue on bottom side
        makeBox(-0.52, -0.58, baseZ - 0.06, 0.38, 0.33, 0.14, pocketPal),
        makeBox(0.52, -0.58, baseZ - 0.06, 0.38, 0.33, 0.14, pocketPal),

        // Forged carbon wheel/part inside cavity
        makeBox(0, 0, partZ, 1.42, 0.72, 0.16, partPal),
        makeBox(-0.46, 0, partZ + 0.04, 0.38, 0.84, 0.18, partPal),
        makeBox(0.46, 0, partZ + 0.04, 0.38, 0.84, 0.18, partPal),
        // Bleed resin overflow grooves glowing on parting edges
        makeBox(-1.04, 0, baseZ + 0.32, 0.28, 0.09, 0.05, bleedPal),
        makeBox(1.04, 0, baseZ + 0.32, 0.28, 0.09, 0.05, bleedPal),
        makeBox(0, -0.62, baseZ + 0.32, 0.09, 0.28, 0.05, bleedPal),
        makeBox(0, 0.62, baseZ + 0.32, 0.09, 0.28, 0.05, bleedPal),

        // Split Upper Piston Left (A) & Right (B)
        makeBox(-0.56 - splitGap * 0.55, 0, pistonZ + 0.16, 1.06, 1.24, 0.22, pistonAPal),
        makeBox(-0.42 - splitGap * 0.55, 0, pistonZ - 0.08, 0.72, 0.76, 0.26, pistonAPal),
        makeBox(0.56 + splitGap * 0.55, 0, pistonZ + 0.16, 1.06, 1.24, 0.22, pistonBPal),
        makeBox(0.42 + splitGap * 0.55, 0, pistonZ - 0.08, 0.72, 0.76, 0.26, pistonBPal),
        // Vertical window bleed channel cue
        makeBox(0, 0, pistonZ + 0.28, 0.09, 0.09, 0.26, bleedPal),
      ];

      // Collect visible quads with depth
      const quads = [];
      for (const m of meshes) {
        const pv = m.verts.map(project);
        for (const f of m.faces) {
          const p0 = pv[f.idx[0]];
          const p1 = pv[f.idx[1]];
          const p2 = pv[f.idx[2]];
          const p3 = pv[f.idx[3]];
          // Screen-space winding check for backface culling
          const cross = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);
          if (cross <= 0) continue;
          const depth = (p0[2] + p1[2] + p2[2] + p3[2]) * 0.25;
          quads.push({ pts: [p0, p1, p2, p3], fill: f.shade, stroke: m.edge, depth });
        }
      }

      quads.sort((a, b) => a.depth - b.depth);

      // Vertical alignment laser guides when exploded
      if (explode > 0.15) {
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = `rgba(240, 138, 36, ${Math.min(0.42, explode * 0.45)})`;
        ctx.lineWidth = 1.2;
        for (const [gx, gy] of [[-0.96, -0.56], [0.96, -0.56], [-0.96, 0.56], [0.96, 0.56]]) {
          const a = project([gx, gy, baseZ - 0.1]);
          const b = project([gx, gy, pistonZ + 0.26]);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const q of quads) {
        ctx.beginPath();
        ctx.moveTo(q.pts[0][0], q.pts[0][1]);
        ctx.lineTo(q.pts[1][0], q.pts[1][1]);
        ctx.lineTo(q.pts[2][0], q.pts[2][1]);
        ctx.lineTo(q.pts[3][0], q.pts[3][1]);
        ctx.closePath();
        ctx.fillStyle = q.fill;
        ctx.fill();
        ctx.strokeStyle = q.stroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  applyOSDefaults();
  initMouldCanvas();
  loadLatestRelease();
})();
