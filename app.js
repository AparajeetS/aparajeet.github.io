/* ==========================================================================
   FLUID CAUSTIC SHADER + SILK IRIS ENTRANCE + INTERACTIVE SPOTLIGHT ENGINE
   ========================================================================== */
(function () {
  "use strict";

  /* ── 1. THEME PERSISTENCE (PORCELAIN DAYLIGHT <-> DEEP OCEAN NIGHT) ── */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  let isDark = false;

  function applyTheme(dark) {
    isDark = dark;
    if (dark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      themeBtn.innerHTML = dark
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
        : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  try {
    const saved = localStorage.getItem("apara_theme");
    if (saved === "dark") applyTheme(true);
    else applyTheme(false);
  } catch (_) {
    applyTheme(false);
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = !isDark;
      applyTheme(next);
      try {
        localStorage.setItem("apara_theme", next ? "dark" : "light");
      } catch (_) {}
    });
  }

  /* ── 2. NON-COUNTDOWN FLUID IRIS & BLUR-UNFOLD ENTRY ── */
  const curtain = document.getElementById("iris-curtain");
  const replayBtn = document.getElementById("replay-intro");

  function playEntrance(force) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem("apara_iris_seen") === "1";
    } catch (_) {}

    if (reduced || !curtain || (seen && !force)) {
      if (curtain) curtain.classList.add("is-gone");
      document.body.classList.add("is-ready");
      return;
    }

    document.body.classList.remove("is-ready");
    curtain.classList.remove("is-gone", "is-open");

    // Trigger orb bloom & iris open smoothly without any numbers/countdown
    requestAnimationFrame(() => {
      setTimeout(() => {
        curtain.classList.add("is-open");
        document.body.classList.add("is-ready");
        try {
          sessionStorage.setItem("apara_iris_seen", "1");
        } catch (_) {}
      }, 260);

      setTimeout(() => {
        curtain.classList.add("is-gone");
      }, 1450);
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (curtain) {
        // Reset orb animation cleanly
        const orb = curtain.querySelector(".iris-orb");
        if (orb) {
          orb.style.animation = "none";
          void orb.offsetWidth;
          orb.style.animation = "";
        }
      }
      playEntrance(true);
    });
  }

  playEntrance(false);

  /* ── 3. CURSOR-REACTIVE SOFT SPOTLIGHT ON GLASS CARDS ── */
  document.addEventListener("pointermove", (e) => {
    const cards = document.querySelectorAll(".glass-panel");
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      if (
        e.clientX >= r.left - 120 &&
        e.clientX <= r.right + 120 &&
        e.clientY >= r.top - 120 &&
        e.clientY <= r.bottom + 120
      ) {
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    });
  }, { passive: true });

  /* ── 4. CATEGORY FILTER CHIPS (WORK.HTML) ── */
  const filterChips = document.querySelectorAll("[data-filter]");
  const filterMeta = document.getElementById("filter-meta");
  if (filterChips.length) {
    const cards = document.querySelectorAll("[data-cat]");
    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const cat = chip.getAttribute("data-filter");
        filterChips.forEach((c) => c.classList.toggle("is-active", c === chip));
        let count = 0;
        cards.forEach((card) => {
          const cats = (card.getAttribute("data-cat") || "").split(" ");
          const show = cat === "all" || cats.includes(cat);
          card.classList.toggle("is-hidden-card", !show);
          if (show) count++;
        });
        if (filterMeta) {
          filterMeta.textContent = `Showing ${count} of ${cards.length} projects`;
        }
      });
    });
  }

  /* ── 5. GPU WEBGL DOMAIN-WARPED IRIDESCENT SILK CAUSTICS ── */
  const canvas = document.getElementById("fluid-stage");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  if (!gl) return;

  const vertSrc = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fragSrc = `
    precision highp float;
    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform float u_time;
    uniform float u_dark;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);
      vec2 m = (u_mouse - 0.5) * vec2(u_res.x / min(u_res.x, u_res.y), 1.0);

      float distM = length(p - m);
      vec2 ripple = (p - m) * exp(-distM * 3.2) * 0.22;

      float t = u_time * 0.14;
      vec2 q = vec2(
        fbm(p * 1.45 + ripple + vec2(0.0, t)),
        fbm(p * 1.45 - ripple + vec2(5.2, 1.3 - t * 0.8))
      );

      vec2 r = vec2(
        fbm(p * 1.6 + 3.2 * q + vec2(1.7 + t * 0.6, 9.2)),
        fbm(p * 1.6 + 3.2 * q + vec2(8.3, 2.8 - t * 0.5))
      );

      float f = fbm(p * 1.3 + 2.6 * r);
      float caustic = smoothstep(0.42, 0.88, f) * smoothstep(0.15, 0.78, length(q));

      // Daylight Porcelain & Ocean Mist palette
      vec3 lightBase = vec3(0.965, 0.976, 0.988);
      vec3 lightTeal = vec3(0.760, 0.945, 0.935);
      vec3 lightSky  = vec3(0.745, 0.885, 0.992);
      vec3 lightMist = vec3(0.855, 0.895, 0.985);

      vec3 colLight = mix(lightBase, lightSky, clamp(f * f * 1.45, 0.0, 1.0));
      colLight = mix(colLight, lightTeal, clamp(length(q) * 0.62, 0.0, 1.0));
      colLight = mix(colLight, lightMist, clamp(r.y * 0.45, 0.0, 1.0));
      colLight += vec3(0.03, 0.055, 0.065) * caustic;

      // Deep Ocean Sapphire Night palette
      vec3 darkBase = vec3(0.024, 0.047, 0.090);
      vec3 darkTeal = vec3(0.045, 0.310, 0.345);
      vec3 darkSky  = vec3(0.035, 0.225, 0.415);
      vec3 darkGlow = vec3(0.110, 0.520, 0.620);

      vec3 colDark = mix(darkBase, darkSky, clamp(f * f * 1.5, 0.0, 1.0));
      colDark = mix(colDark, darkTeal, clamp(length(q) * 0.7, 0.0, 1.0));
      colDark += darkGlow * caustic * 0.42;

      vec3 col = mix(colLight, colDark, u_dark);

      // Anti-banding micro-dither
      float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * (1.5 / 255.0);
      gl_FragColor = vec4(col + grain, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

  const locPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_res");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uDark = gl.getUniformLocation(prog, "u_dark");

  let mx = 0.62, my = 0.68, tx = 0.62, ty = 0.68;
  let darkBlend = isDark ? 1.0 : 0.0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", (e) => {
    tx = e.clientX / Math.max(1, window.innerWidth);
    ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });

  const tStart = performance.now();
  function render(now) {
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;
    const targetDark = isDark ? 1.0 : 0.0;
    darkBlend += (targetDark - darkBlend) * 0.08;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uTime, (now - tStart) * 0.001);
    gl.uniform1f(uDark, darkBlend);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();
