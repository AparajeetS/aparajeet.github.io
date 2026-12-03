/* ==========================================================================
   ATELIER ENGINE — ENTRY SHUTTER + 5-MODE MATHEMATICAL CANVAS + FILTERS
   ========================================================================== */
(function () {
  "use strict";

  /* ── 1. LIVE BHUBANESWAR (IST) TELEMETRY CLOCK ── */
  const clockEl = document.getElementById("ist-clock");
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);
      clockEl.textContent = `BBI ${fmt} IST`;
    } catch (_) {
      clockEl.textContent = "BBI · INDIA";
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ── 2. CHOREOGRAPHED ENTRY CALIBRATION SHUTTER ── */
  const shutter = document.getElementById("intro-shutter");
  const hud = document.getElementById("intro-hud");
  const counterEl = document.getElementById("intro-counter-num");
  const barFill = document.getElementById("intro-bar-fill");
  const statusEl = document.getElementById("intro-status");
  const skipBtn = document.getElementById("intro-skip");
  const replayBtn = document.getElementById("replay-intro");

  const STATUS_STEPS = [
    "CALIBRATING COORDINATE FRAME // 20.30°N 85.82°E",
    "LOADING GB1 C-ALPHA BACKBONE & ESM-2 TENSORS",
    "LOCKING BENCHFLOW SIGNAL GATE // +0.108 LIFT",
    "SIGNAL LOCKED — OPENING ARCHIVE"
  ];

  let introAnimId = null;

  function finishIntro() {
    if (introAnimId) cancelAnimationFrame(introAnimId);
    document.body.classList.remove("intro-pending");
    if (!shutter || !hud) return;
    shutter.classList.add("is-opening");
    hud.classList.add("is-hidden");
    try {
      sessionStorage.setItem("apara_intro_seen", "1");
    } catch (_) {}
    setTimeout(() => {
      shutter.classList.add("is-hidden");
      shutter.classList.remove("is-opening");
      hud.classList.add("is-gone");
    }, 900);
  }

  function runIntro(force) {
    if (!shutter || !hud) {
      document.body.classList.remove("intro-pending");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem("apara_intro_seen") === "1";
    } catch (_) {}

    if (reduced || (seen && !force)) {
      shutter.classList.add("is-hidden");
      hud.classList.add("is-gone");
      document.body.classList.remove("intro-pending");
      return;
    }

    document.body.classList.add("intro-pending");
    shutter.classList.remove("is-hidden", "is-opening");
    hud.classList.remove("is-hidden", "is-gone");

    const duration = 1350;
    const start = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const pct = Math.round(eased * 100);
      if (counterEl) counterEl.textContent = String(pct).padStart(3, "0");
      if (barFill) barFill.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (statusEl) {
        const idx = Math.min(STATUS_STEPS.length - 1, Math.floor(eased * STATUS_STEPS.length));
        statusEl.textContent = STATUS_STEPS[idx];
      }
      if (p < 1) {
        introAnimId = requestAnimationFrame(tick);
      } else {
        setTimeout(finishIntro, 140);
      }
    }
    introAnimId = requestAnimationFrame(tick);
  }

  if (skipBtn) skipBtn.addEventListener("click", finishIntro);
  window.addEventListener("keydown", (e) => {
    if ((e.key === "Escape" || e.key === "Enter") && shutter && !shutter.classList.contains("is-hidden")) {
      finishIntro();
    }
  });
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      runIntro(true);
    });
  }

  runIntro(false);

  /* ── 3. ARCHIVE CATEGORY FILTER (WORK.HTML) ── */
  const filterBtns = document.querySelectorAll("[data-filter]");
  const filterCountEl = document.getElementById("filter-count");
  if (filterBtns.length) {
    const rows = document.querySelectorAll(".specimen-row[data-cat]");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        let shown = 0;
        rows.forEach((row) => {
          const cats = (row.getAttribute("data-cat") || "").split(" ");
          const match = cat === "all" || cats.includes(cat);
          row.classList.toggle("is-filtered-out", !match);
          if (match) shown++;
        });
        if (filterCountEl) filterCountEl.textContent = `SHOWING ${String(shown).padStart(2, "0")} / ${String(rows.length).padStart(2, "0")}`;
      });
    });
  }

  /* ── 4. MULTI-MODE GENERATIVE MATHEMATICAL SCULPTURE CANVAS ── */
  const canvas = document.getElementById("atelier-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const modeReadout = document.getElementById("canvas-mode-label");
  const coordReadout = document.getElementById("canvas-coord-label");
  const modeBtns = document.querySelectorAll("[data-canvas-mode]");

  const MODE_META = {
    attractor: "MODE 00 // LORENZ-CLIFFORD PHASE FIELD",
    protein: "MODE 01 // GB1 55-RESIDUE Cα + G9L↔L12G ARC",
    signal: "MODE 02 // MULTI-DETRENDER TRANSIT SIGNAL GATE",
    phason: "MODE 03 // QUASICRYSTAL PHASON LATTICE",
    organoid: "MODE 04 // DAY-30 ORGANOID CONTOUR + MEA SPIKES"
  };

  let activeMode = canvas.getAttribute("data-default-mode") || "attractor";
  let W = 0, H = 0, dpr = 1;
  let pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  function setMode(mode) {
    if (!MODE_META[mode]) return;
    activeMode = mode;
    if (modeReadout) modeReadout.textContent = MODE_META[mode];
    modeBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-canvas-mode") === mode));
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.getAttribute("data-canvas-mode")));
  });

  document.querySelectorAll("[data-hover-mode]").forEach((row) => {
    row.addEventListener("mouseenter", () => setMode(row.getAttribute("data-hover-mode")));
  });

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(260, rect.width);
    H = Math.max(240, rect.height);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  canvas.parentElement.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    if (coordReadout) {
      coordReadout.textContent = `X:${pointer.tx.toFixed(2)} Y:${pointer.ty.toFixed(2)}`;
    }
  });

  /* Precompute 55-residue GB1 beta-grasp-like 3D C-alpha fold (sheet + helix + sheet) */
  const gb1Nodes = [];
  for (let i = 0; i < 55; i++) {
    const u = i / 54;
    let x, y, z;
    if (i < 18) {
      // Beta hairpin 1 (sites 2..19 — includes G9 at idx 7 and L12 at idx 10!)
      const s = i / 17;
      const strand = i < 9 ? (i / 8) : (1 - (i - 9) / 8);
      x = (strand - 0.5) * 1.55;
      y = (i < 9 ? -0.52 : -0.18) + Math.sin(s * Math.PI) * 0.08;
      z = Math.sin(i * 1.1) * 0.18 - 0.25;
    } else if (i < 34) {
      // Alpha helix (sites 20..35)
      const h = (i - 18) / 15;
      const ang = (i - 18) * 1.72;
      x = (0.5 - h) * 1.45;
      y = 0.22 + Math.cos(ang) * 0.28;
      z = 0.34 + Math.sin(ang) * 0.28;
    } else {
      // Beta hairpin 2 (sites 36..56)
      const strand = i < 45 ? ((i - 34) / 10) : (1 - (i - 45) / 9);
      x = (strand - 0.5) * 1.5;
      y = i < 45 ? 0.56 : 0.22;
      z = -0.3 + Math.cos(i * 0.9) * 0.16;
    }
    gb1Nodes.push({ x, y, z, idx: i + 2 });
  }

  /* Precompute Attractor Ribbon Particles */
  const particles = Array.from({ length: 150 }, (_, i) => ({
    ang: (i / 150) * Math.PI * 2,
    rad: 0.22 + (i % 13) * 0.055,
    phase: i * 0.37,
    speed: 0.35 + (i % 7) * 0.08
  }));

  function drawGridOverlay() {
    ctx.strokeStyle = "rgba(242, 239, 233, 0.045)";
    ctx.lineWidth = 1;
    const step = 48;
    ctx.beginPath();
    for (let x = step; x < W; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = step; y < H; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // Subtle crosshair at pointer
    const px = pointer.x * W;
    const py = pointer.y * H;
    ctx.strokeStyle = "rgba(228, 168, 74, 0.18)";
    ctx.beginPath();
    ctx.moveTo(px - 10, py);
    ctx.lineTo(px + 10, py);
    ctx.moveTo(px, py - 10);
    ctx.lineTo(px, py + 10);
    ctx.stroke();
  }

  function renderAttractor(t) {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const scale = Math.min(W, H) * 0.36;
    const tiltX = (pointer.y - 0.5) * 1.4;
    const tiltY = (pointer.x - 0.5) * 1.8;

    for (let k = 0; k < particles.length; k++) {
      const p = particles[k];
      ctx.beginPath();
      for (let s = 0; s < 14; s++) {
        const ts = t * 0.55 * p.speed - s * 0.045 + p.phase;
        const x3 = Math.sin(ts * 1.3 + tiltY) * Math.cos(ts * 0.7 + p.ang);
        const y3 = Math.sin(ts * 0.9 - p.ang) * Math.cos(ts * 1.6 + tiltX);
        const z3 = Math.cos(ts * 1.1 + p.ang);
        const persp = 1 / (2.2 - z3 * 0.55);
        const sx = cx + x3 * scale * 1.65 * persp;
        const sy = cy + y3 * scale * 1.55 * persp;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      if (k % 9 === 0) ctx.strokeStyle = "rgba(235, 90, 60, 0.55)";
      else if (k % 5 === 0) ctx.strokeStyle = "rgba(62, 207, 178, 0.45)";
      else ctx.strokeStyle = "rgba(228, 168, 74, 0.34)";
      ctx.lineWidth = k % 9 === 0 ? 1.5 : 1;
      ctx.stroke();
    }
  }

  function renderProtein(t) {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const scale = Math.min(W, H) * 0.38;
    const ry = t * 0.48 + (pointer.x - 0.5) * 2.4;
    const rx = 0.35 + (pointer.y - 0.5) * 1.6;
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const cosX = Math.cos(rx), sinX = Math.sin(rx);

    const proj = gb1Nodes.map((n) => {
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const y2 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const p = 1.65 / (2.4 - z2 * 0.65);
      return { x: cx + x1 * scale * p, y: cy + y2 * scale * p, z: z2, raw: n };
    });

    // Contact chords
    ctx.lineWidth = 0.75;
    for (let i = 0; i < proj.length; i++) {
      for (let j = i + 3; j < proj.length; j++) {
        const dx = gb1Nodes[i].x - gb1Nodes[j].x;
        const dy = gb1Nodes[i].y - gb1Nodes[j].y;
        const dz = gb1Nodes[i].z - gb1Nodes[j].z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 0.52) {
          ctx.strokeStyle = "rgba(242, 239, 233, 0.09)";
          ctx.beginPath();
          ctx.moveTo(proj[i].x, proj[i].y);
          ctx.lineTo(proj[j].x, proj[j].y);
          ctx.stroke();
        }
      }
    }

    // Backbone trace
    ctx.strokeStyle = "rgba(228, 168, 74, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    proj.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    // Compensatory pair highlight: G9 (idx 7) <-> L12 (idx 10)
    const g9 = proj[7], l12 = proj[10];
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);
    ctx.strokeStyle = `rgba(62, 207, 178, ${0.65 + 0.35 * pulse})`;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(g9.x, g9.y);
    ctx.lineTo(l12.x, l12.y);
    ctx.stroke();
    ctx.setLineDash([]);

    proj.forEach((pt, idx) => {
      const isPair = idx === 7 || idx === 10;
      ctx.fillStyle = isPair ? "#3ECFB2" : (idx >= 18 && idx < 34 ? "#EB5A3C" : "#F2EFE9");
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isPair ? 5.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = "500 10px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#3ECFB2";
    ctx.fillText("G9L", g9.x + 8, g9.y - 6);
    ctx.fillText("L12G (RESCUE 0.529)", l12.x + 8, l12.y + 12);
  }

  function renderSignal(t) {
    const padX = W * 0.09;
    const midTop = H * 0.36;
    const midBot = H * 0.7;
    const spanW = W - padX * 2;

    // Upper trace: phase-folded transit dip
    ctx.strokeStyle = "rgba(228, 168, 74, 0.85)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const u = i / 180;
      const x = padX + u * spanW;
      const center = 0.5 + (pointer.x - 0.5) * 0.25;
      const dip = Math.exp(-Math.pow((u - center) / 0.045, 4)) * 46;
      const noise = Math.sin(u * 43 + t * 2.4) * 3.2 + Math.cos(u * 97 - t * 1.7) * 2.1;
      const y = midTop + dip + noise;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Lower trace: multi-detrender box-least-squares periodogram
    const bars = 68;
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const x = padX + u * spanW;
      const isTruePeak = i === 42;
      const isAlias = i === 21;
      let h = 10 + Math.abs(Math.sin(i * 1.9 + t * 0.8)) * 18;
      if (isTruePeak) h = 84 + Math.sin(t * 3) * 6;
      if (isAlias) h = 44;
      ctx.fillStyle = isTruePeak ? "#3ECFB2" : (isAlias ? "rgba(235, 90, 60, 0.65)" : "rgba(242, 239, 233, 0.22)");
      ctx.fillRect(x - 2, midBot - h, 4, h);
      if (isTruePeak) {
        ctx.font = "500 10px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#3ECFB2";
        ctx.fillText("LOCKED PEAK", x - 34, midBot - h - 10);
      }
      if (isAlias) {
        ctx.font = "500 9px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#EB5A3C";
        ctx.fillText("ALIAS VETO", x - 28, midBot - h - 8);
      }
    }
  }

  function renderPhason(t) {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const rings = 5;
    const symmetry = 10;
    const maxR = Math.min(W, H) * 0.39;
    const shift = (pointer.x - 0.5) * 0.65 + t * 0.15;

    for (let r = 1; r <= rings; r++) {
      const rad = (r / rings) * maxR;
      const pts = [];
      for (let k = 0; k < symmetry; k++) {
        const ang = (k / symmetry) * Math.PI * 2 + shift * (r % 2 === 0 ? 1 : -0.7);
        const phasonFlip = Math.sin(t * 1.6 + k * 1.257 + r + pointer.y * 4) * 8;
        pts.push({
          x: cx + Math.cos(ang) * (rad + phasonFlip),
          y: cy + Math.sin(ang) * (rad + phasonFlip)
        });
      }
      ctx.strokeStyle = r % 2 === 0 ? "rgba(228, 168, 74, 0.5)" : "rgba(62, 207, 178, 0.35)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.stroke();

      // Star chords
      ctx.strokeStyle = "rgba(235, 90, 60, 0.22)";
      ctx.beginPath();
      for (let k = 0; k < symmetry; k++) {
        const nxt = pts[(k + 3) % symmetry];
        ctx.moveTo(pts[k].x, pts[k].y);
        ctx.lineTo(nxt.x, nxt.y);
      }
      ctx.stroke();

      pts.forEach((p) => {
        ctx.fillStyle = "#F2EFE9";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function renderOrganoid(t) {
    const cx = W * 0.42;
    const cy = H * 0.5;
    const baseR = Math.min(W, H) * 0.25;

    // Ground truth manual contour vs Otsu contour
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const lobe =
          Math.sin(a * 3 + t * 0.5) * 11 +
          Math.cos(a * 5 - t * 0.35) * 6 +
          Math.sin(a * 8 + pointer.x * 5) * 3;
        const r = baseR + lobe - layer * 7;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.92;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (layer === 0) {
        ctx.fillStyle = "rgba(228, 168, 74, 0.08)";
        ctx.fill();
        ctx.strokeStyle = "rgba(228, 168, 74, 0.85)";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#3ECFB2";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // MEA 8-channel spike raster on right side
    const rx = W * 0.72;
    const rw = W * 0.21;
    ctx.font = "500 9px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#E4A84A";
    ctx.fillText("DICE 0.963 // MEA", rx, cy - baseR - 10);

    for (let ch = 0; ch < 6; ch++) {
      const y = cy - baseR * 0.75 + ch * (baseR * 0.3);
      ctx.strokeStyle = "rgba(242, 239, 233, 0.14)";
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.lineTo(rx + rw, y);
      ctx.stroke();

      for (let s = 0; s < 9; s++) {
        const phase = ((s * 0.13 + ch * 0.19 + t * 0.22) % 1);
        const fire = Math.sin(s * 7.3 + ch * 3.1) > 0.15;
        if (fire) {
          const sx = rx + phase * rw;
          ctx.strokeStyle = ch % 2 === 0 ? "#3ECFB2" : "#EB5A3C";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sx, y - 6);
          ctx.lineTo(sx, y + 6);
          ctx.stroke();
        }
      }
    }
  }

  const t0 = performance.now();
  function animate(now) {
    const t = (now - t0) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;

    ctx.clearRect(0, 0, W, H);
    drawGridOverlay();

    if (activeMode === "protein") renderProtein(t);
    else if (activeMode === "signal") renderSignal(t);
    else if (activeMode === "phason") renderPhason(t);
    else if (activeMode === "organoid") renderOrganoid(t);
    else renderAttractor(t);

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
