/* =====================================================================
   MAX VERSTAPPEN — INTERACTIVE TELEMETRY & MOTION ENGINE
   Zero-dependency Interactive Engine · Respects prefers-reduced-motion
   ===================================================================== */
(function (global) {
  "use strict";

  const {
    DRIVER_PROFILE,
    SEASONS,
    CIRCUITS,
    RECORD_DOSSIERS,
    ARCHIVE_EDITIONS,
    ECOSYSTEM
  } = global.MVPortfolio.data;
  const { mountLiveScene } = global.MVPortfolio;

  let activeModalSceneCleanup = null;
  let archiveSceneMounted = false;

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Optional Subtle Web Audio Synth (Default OFF) ---------- */
  class SoundEngine {
    constructor() {
      this.enabled = false;
      this.ctx = null;
    }
    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled && !this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.enabled) this.tick(720, 0.045, 0.04);
      return this.enabled;
    }
    tick(freq = 560, dur = 0.035, vol = 0.03) {
      if (!this.enabled || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch {
        /* Ignore autoplay restrictions */
      }
    }
    lightsOut() {
      this.tick(880, 0.14, 0.05);
    }
  }

  const sfx = new SoundEngine();

  /* ---------- State ---------- */
  const state = {
    era: "all",
    metric: "wins",
    selectedYear: 2023,
    circuitId: CIRCUITS[0].id,
    editionId: ARCHIVE_EDITIONS[0].id,
    lapRAF: null,
    lapProgress: 0,
    tracePhase: 0,
    traceRAF: null,
    lastModalTrigger: null
  };

  /* ---------- Utility: Formatted Counter Roll-In ---------- */
  function animateCounter(el, target, decimals = 0, suffix = "", duration = 1200) {
    if (REDUCED_MOTION) {
      el.textContent = formatNum(target, decimals) + suffix;
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatNum(target * eased, decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = formatNum(target, decimals) + suffix;
    };
    requestAnimationFrame(step);
  }

  function formatNum(num, decimals) {
    if (decimals > 0) {
      return num.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }
    return Math.round(num).toLocaleString("en-US");
  }

  /* ---------- 1. Preloader: 5-Red-Light Start Sequence ---------- */
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    const pods = [...document.querySelectorAll(".gantry__pod")];
    const label = document.getElementById("preloaderLabel");
    const skip = document.getElementById("preloaderSkip");

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      preloader.classList.add("is-done");
      document.body.classList.remove("preloader-active");
      document.body.classList.add("hero-ready");
      sfx.lightsOut();
      startHeroCounters();
    };

    if (REDUCED_MOTION) {
      finish();
      return;
    }

    skip.addEventListener("click", finish);
    preloader.addEventListener("click", (e) => {
      if (e.target === preloader) finish();
    });

    pods.forEach((pod, i) => {
      setTimeout(() => {
        if (finished) return;
        pod.classList.add("is-lit");
        label.innerHTML = `<strong>LIGHT ${i + 1} / 5</strong> · HOLDING`;
        sfx.tick(420 + i * 35, 0.05, 0.03);
      }, 150 + i * 165);
    });

    setTimeout(() => {
      if (finished) return;
      pods.forEach((p) => p.classList.remove("is-lit"));
      label.innerHTML = `<strong style="color:#22D37A">LIGHTS OUT</strong> · AWAY WE GO`;
      setTimeout(finish, 260);
    }, 150 + 5 * 165 + 180);
  }

  /* ---------- 2. Hero Stats & Parallax ---------- */
  let countersStarted = false;
  function renderHeroStats() {
    const grid = document.getElementById("heroStatsGrid");
    grid.innerHTML = DRIVER_PROFILE.stats
      .map(
        (s, i) => `
        <div class="tele-cell tele-cell--${s.accent}">
          <span class="tele-cell__label">${s.label}</span>
          <span class="tele-cell__value" data-counter="${i}">0${s.suffix}</span>
          <span class="tele-cell__detail">${s.detail}</span>
        </div>`
      )
      .join("");
  }

  function startHeroCounters() {
    if (countersStarted) return;
    countersStarted = true;
    document.querySelectorAll("[data-counter]").forEach((el, idx) => {
      const stat = DRIVER_PROFILE.stats[Number(el.dataset.counter)];
      setTimeout(() => {
        animateCounter(el, stat.value, stat.decimals, stat.suffix, 1250);
      }, idx * 80);
    });
  }

  function initHeroParallax() {
    if (REDUCED_MOTION) return;
    const hero = document.querySelector(".hero");
    const wrap = document.getElementById("heroPlateWrap");
    const wm = document.getElementById("heroWatermark");
    if (!hero || !wrap || !wm) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          wm.style.transform = `translate3d(${y * -0.06}px, ${y * 0.22}px, 0)`;
        }
      },
      { passive: true }
    );

    if (window.matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("pointermove", (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * -18;
        targetY = (e.clientY / window.innerHeight - 0.5) * -10;
      });
      hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
      });
    }

    const loop = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      const scrollOffset = Math.min(window.scrollY, window.innerHeight) * 0.14;
      wrap.style.transform = `translate3d(${curX}px, ${curY + scrollOffset}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- 2b. Ultra-Realistic Optically-Lit Volumetric Rain Engine ---------- */
  function initHeroLiveRain() {
    const canvas = document.getElementById("heroRainCanvas");
    const ersEl = document.getElementById("fxErsLight");
    const hero = document.querySelector(".hero");
    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let heroVisible = true;
    let last = performance.now();

    const resize = () => {
      w = hero.clientWidth || window.innerWidth;
      h = hero.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0].isIntersecting;
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    // Slant angle matching the real falling rain inside hero-max.jpg (~10.5 deg \)
    const SLOPE_X = 0.185;

    const makeDrop = (layer, randomY = true) => {
      const speed =
        layer === 0
          ? 460 + Math.random() * 240
          : layer === 1
            ? 920 + Math.random() * 440
            : 1380 + Math.random() * 520;
      const len =
        layer === 0
          ? 18 + Math.random() * 22
          : layer === 1
            ? 34 + Math.random() * 44
            : 58 + Math.random() * 72;
      return {
        layer,
        x: Math.random() * (w + 260) - 130,
        y: randomY ? Math.random() * (h + 120) - 60 : -len - Math.random() * 80,
        speed,
        len,
        width: layer === 0 ? 0.65 : layer === 1 ? 1.05 : 1.75,
        alpha:
          layer === 0
            ? 0.09 + Math.random() * 0.1
            : layer === 1
              ? 0.18 + Math.random() * 0.2
              : 0.12 + Math.random() * 0.16
      };
    };

    // Multi-depth rain layers: far mist, mid sharp streaks, close blurred streaks
    const drops = [
      ...Array.from({ length: 135 }, () => makeDrop(0)),
      ...Array.from({ length: 105 }, () => makeDrop(1)),
      ...Array.from({ length: 24 }, () => makeDrop(2))
    ];

    // Foreground out-of-focus atmospheric bokeh spray & lens droplets
    const bokeh = Array.from({ length: 26 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 5.2,
      vy: 55 + Math.random() * 140,
      vx: 10 + Math.random() * 26,
      alpha: 0.04 + Math.random() * 0.12,
      phase: Math.random() * Math.PI * 2
    }));

    // Fine drifting mist splash particles near the glowing rear rain light
    const sparks = Array.from({ length: 38 }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.6 + Math.random() * 0.9,
      r: 0.9 + Math.random() * 1.9,
      reset: true
    }));

    const getLightCenter = () => {
      const heroRect = hero.getBoundingClientRect();
      if (ersEl) {
        const r = ersEl.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - heroRect.left,
          y: r.top + r.height / 2 - heroRect.top,
          radius: Math.max(150, r.width * 0.62)
        };
      }
      return { x: w * 0.52, y: h * 0.72, radius: 260 };
    };

    const drawFrame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!heroVisible || REDUCED_MOTION) {
        if (!REDUCED_MOTION) requestAnimationFrame(drawFrame);
        return;
      }

      ctx.clearRect(0, 0, w, h);
      const light = getLightCenter();
      // Subtle ERS glow pulse synchronized visually with CSS rain light
      const pulse = 0.72 + 0.28 * Math.sin(now * 0.0054) * Math.sin(now * 0.0027);
      const neonX = w * 0.82;
      const neonY = h * 0.24;

      ctx.lineCap = "round";

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.speed * dt;
        d.x += d.speed * SLOPE_X * dt;

        if (d.y > h + 90 || d.x > w + 180) {
          const fresh = makeDrop(d.layer, false);
          d.x = fresh.x;
          d.y = fresh.y;
          d.speed = fresh.speed;
          d.len = fresh.len;
        }

        const x2 = d.x + d.len * SLOPE_X;
        const y2 = d.y + d.len;

        // Optical light scattering: droplets near the F1 rear rain light glow crimson/amber!
        const dxL = d.x - light.x;
        const dyL = d.y - light.y;
        const distL = Math.hypot(dxL, dyL);
        const redInfluence = Math.max(0, 1 - distL / light.radius) * pulse;

        // Subtle rose tint near the upper neon '1' sign
        const distN = Math.hypot(d.x - neonX, d.y - neonY);
        const neonInfluence = Math.max(0, 1 - distN / (w * 0.28)) * 0.45;

        const rCol = Math.round(212 + 43 * Math.max(redInfluence, neonInfluence));
        const gCol = Math.round(224 * (1 - redInfluence * 0.72) * (1 - neonInfluence * 0.65));
        const bCol = Math.round(244 * (1 - redInfluence * 0.82) * (1 - neonInfluence * 0.6));
        const finalAlpha = Math.min(0.75, d.alpha + redInfluence * 0.34 + neonInfluence * 0.12);

        ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${finalAlpha.toFixed(3)})`;
        ctx.lineWidth = d.width + redInfluence * 0.75;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Lit spray droplets kicking upward around the glowing rain light & wet tarmac
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.reset || sp.life >= sp.maxLife) {
          sp.reset = false;
          sp.life = 0;
          sp.maxLife = 0.55 + Math.random() * 0.85;
          sp.x = light.x + (Math.random() - 0.35) * light.radius * 0.8;
          sp.y = light.y + (Math.random() - 0.5) * light.radius * 0.55;
          sp.vx = (Math.random() - 0.15) * 95;
          sp.vy = -45 - Math.random() * 115;
          sp.r = 0.8 + Math.random() * 1.9;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt; // gravity
        const t = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = `rgba(255, ${Math.round(90 + 130 * t)}, ${Math.round(70 + 80 * t)}, ${(t * 0.58 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (0.6 + 0.4 * t), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft floating out-of-focus lens rain bokeh
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        b.y += b.vy * dt;
        b.x += b.vx * dt;
        if (b.y > h + 20) {
          b.y = -20;
          b.x = Math.random() * w;
        }
        if (b.x > w + 20) b.x = -20;
        const dxL = b.x - light.x;
        const dyL = b.y - light.y;
        const redInf = Math.max(0, 1 - Math.hypot(dxL, dyL) / (light.radius * 1.35));
        const twinkle = 0.7 + 0.3 * Math.sin(now * 0.002 + b.phase);
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.2);
        if (redInf > 0.15) {
          grad.addColorStop(0, `rgba(255, 95, 78, ${(b.alpha * (1 + redInf) * twinkle).toFixed(3)})`);
        } else {
          grad.addColorStop(0, `rgba(215, 228, 250, ${(b.alpha * twinkle).toFixed(3)})`);
        }
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(drawFrame);
    };

    requestAnimationFrame(drawFrame);
  }

  /* ---------- 3. Profile Section ---------- */
  function renderProfile() {
    document.getElementById("manifestoBody").textContent = DRIVER_PROFILE.manifesto;
    document.getElementById("driverSpecs").innerHTML = DRIVER_PROFILE.specs
      .map(
        (s) => `
        <div class="spec-row">
          <span class="spec-row__key">${s.key}</span>
          <span class="spec-row__val">${s.value}</span>
        </div>`
      )
      .join("");
    mountLiveScene(document.getElementById("helmetFrame"), "helmet-studio");
  }

  /* ---------- 4. Career Chart & Spotlight ---------- */
  function getFilteredSeasons() {
    if (state.era === "all") return SEASONS;
    return SEASONS.filter((s) => s.era === state.era);
  }

  function renderCareerChart() {
    const wrap = document.getElementById("careerChartWrap");
    const label = document.getElementById("chartLabel");
    const list = getFilteredSeasons();
    const metricMeta = {
      wins: { title: "Annual Grand Prix Victories", max: 20, unit: "W" },
      points: { title: "Annual World Championship Points", max: 600, unit: "PTS" },
      podiums: { title: "Annual Podium Finishes", max: 22, unit: "POD" }
    }[state.metric];

    label.textContent = `${metricMeta.title} · ${list[0].year}–${list[list.length - 1].year}`;

    const W = 940;
    const H = 250;
    const padL = 42;
    const padR = 20;
    const padT = 28;
    const padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const slot = plotW / list.length;
    const barW = Math.min(48, slot * 0.6);

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((f) => {
        const y = padT + plotH - f * plotH;
        const val = Math.round(metricMeta.max * f);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="${f === 0 ? "none" : "3 6"}" />
          <text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="#5A6478" font-family="JetBrains Mono" font-size="10">${val}</text>`;
      })
      .join("");

    const bars = list
      .map((s, i) => {
        const val = s[state.metric];
        const h = Math.max(4, (val / metricMeta.max) * plotH);
        const cx = padL + slot * i + slot / 2;
        const x = cx - barW / 2;
        const y = padT + plotH - h;
        const isSelected = s.year === state.selectedYear;
        const fill = s.isTitle ? "#F5C518" : "#E80D24";
        const opacity = isSelected ? 1 : 0.48;
        return `
          <g class="chart-bar-hit" data-year="${s.year}" role="button" tabindex="0" aria-label="${s.year}: ${val} ${metricMeta.unit}">
            <rect x="${cx - slot / 2}" y="${padT}" width="${slot}" height="${plotH + padB}" fill="transparent" />
            ${
              isSelected
                ? `<rect x="${x - 4}" y="${padT}" width="${barW + 8}" height="${plotH}" fill="rgba(255,255,255,0.03)" stroke="${fill}" stroke-opacity="0.35" stroke-dasharray="3 3" />`
                : ""
            }
            <rect class="visual" x="${x}" y="${y}" width="${barW}" height="${h}" rx="2" fill="${fill}" opacity="${opacity}" />
            <text x="${cx}" y="${y - 8}" text-anchor="middle" fill="${isSelected ? "#FFFFFF" : "#8C97AC"}" font-family="JetBrains Mono" font-weight="${isSelected ? "700" : "500"}" font-size="11">${val}</text>
            <text x="${cx}" y="${H - 18}" text-anchor="middle" fill="${isSelected ? "#FFFFFF" : "#8893A8"}" font-family="JetBrains Mono" font-weight="${isSelected ? "700" : "400"}" font-size="11">${s.year}</text>
            ${s.isTitle ? `<text x="${cx}" y="${H - 4}" text-anchor="middle" fill="#F5C518" font-family="JetBrains Mono" font-size="8">★</text>` : ""}
          </g>`;
      })
      .join("");

    wrap.innerHTML = `<svg class="career-svg" viewBox="0 0 ${W} ${H}" aria-label="${metricMeta.title}">${gridLines}${bars}</svg>`;

    wrap.querySelectorAll(".chart-bar-hit").forEach((el) => {
      const select = () => {
        state.selectedYear = Number(el.dataset.year);
        sfx.tick(620, 0.03, 0.025);
        renderCareerChart();
        renderSeasonSpotlight();
        renderSeasonScrubber();
      };
      el.addEventListener("click", select);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select();
        }
      });
    });
  }

  function renderSeasonSpotlight() {
    const s = SEASONS.find((item) => item.year === state.selectedYear) || SEASONS[SEASONS.length - 1];
    const container = document.getElementById("seasonSpotlight");
    container.innerHTML = `
      <div class="spotlight-left">
        <div>
          <div class="spotlight-meta">
            <span class="pill ${s.isTitle ? "pill--gold" : "pill--crimson"}">${s.positionLabel}</span>
            <span class="pill">${s.chassis}</span>
            <span class="pill">CAR #${s.number}</span>
          </div>
          <div class="spotlight-year" style="margin-top: 16px;">${s.year}</div>
          <div class="spotlight-headline">${s.headline}</div>
        </div>
        <div>
          <p class="spotlight-summary">${s.summary}</p>
          <div class="spotlight-highlight">◆ ${s.team.toUpperCase()} · ${s.highlight.toUpperCase()}</div>
        </div>
      </div>
      <div class="spotlight-right">
        <div class="spot-stat">
          <span class="spot-stat__label">GP WINS</span>
          <span class="spot-stat__val ${s.isTitle ? "is-gold" : ""}">${s.wins}</span>
          <span class="spot-stat__sub">Victories</span>
        </div>
        <div class="spot-stat">
          <span class="spot-stat__label">POLE POSITIONS</span>
          <span class="spot-stat__val">${s.poles}</span>
          <span class="spot-stat__sub">Qualifying P1</span>
        </div>
        <div class="spot-stat">
          <span class="spot-stat__label">PODIUMS</span>
          <span class="spot-stat__val">${s.podiums}</span>
          <span class="spot-stat__sub">Top-3 Finishes</span>
        </div>
        <div class="spot-stat">
          <span class="spot-stat__label">WDC POINTS</span>
          <span class="spot-stat__val">${s.points}</span>
          <span class="spot-stat__sub">Final: ${s.positionLabel}</span>
        </div>
      </div>`;
  }

  function renderSeasonScrubber() {
    const scrubber = document.getElementById("seasonScrubber");
    scrubber.innerHTML = SEASONS.map(
      (s) => `
        <button
          type="button"
          class="season-chip ${s.isTitle ? "is-title" : ""} ${s.year === state.selectedYear ? "is-active" : ""}"
          data-scrub="${s.year}"
          role="tab"
          aria-selected="${s.year === state.selectedYear}"
        >
          <span>${s.year}</span>
        </button>`
    ).join("");

    scrubber.querySelectorAll("[data-scrub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedYear = Number(btn.dataset.scrub);
        const season = SEASONS.find((item) => item.year === state.selectedYear);
        if (state.era !== "all" && season && season.era !== state.era) {
          state.era = "all";
          document.querySelectorAll("[data-era]").forEach((b) =>
            b.classList.toggle("is-active", b.dataset.era === "all")
          );
        }
        sfx.tick(580, 0.03, 0.025);
        renderCareerChart();
        renderSeasonSpotlight();
        renderSeasonScrubber();
      });
    });
  }

  function initCareerControls() {
    document.querySelectorAll("[data-era]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.era = btn.dataset.era;
        document.querySelectorAll("[data-era]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const filtered = getFilteredSeasons();
        if (!filtered.some((s) => s.year === state.selectedYear)) {
          state.selectedYear = filtered[filtered.length - 1].year;
        }
        sfx.tick(640, 0.03, 0.025);
        renderCareerChart();
        renderSeasonSpotlight();
        renderSeasonScrubber();
      });
    });

    document.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.metric = btn.dataset.metric;
        document.querySelectorAll("[data-metric]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        sfx.tick(700, 0.03, 0.025);
        renderCareerChart();
      });
    });
  }

  /* ---------- 5. Circuit Mastery Lab & Telemetry Trace ---------- */
  function renderCircuitList() {
    const list = document.getElementById("circuitList");
    list.innerHTML = CIRCUITS.map(
      (c) => `
        <button
          type="button"
          class="circuit-btn ${c.id === state.circuitId ? "is-active" : ""}"
          data-circuit="${c.id}"
          role="tab"
          aria-selected="${c.id === state.circuitId}"
        >
          <div>
            <div class="circuit-btn__code">${c.code} · ${c.country.toUpperCase()}</div>
            <div class="circuit-btn__name">${c.shortName}</div>
          </div>
          <span class="circuit-btn__wins">${c.wins}× W</span>
        </button>`
    ).join("");

    list.querySelectorAll("[data-circuit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.circuitId === btn.dataset.circuit) return;
        state.circuitId = btn.dataset.circuit;
        state.lapProgress = 0;
        sfx.tick(680, 0.04, 0.03);
        renderCircuitList();
        updateCircuitStage();
      });
    });
  }

  function updateCircuitStage() {
    const c = CIRCUITS.find((item) => item.id === state.circuitId) || CIRCUITS[0];
    document.getElementById("stageCode").textContent = `${c.code} · LIVE LAP SIMULATION`;
    document.getElementById("stageCoords").textContent = c.coords;
    document.getElementById("traceCircuitName").textContent = c.name;

    const base = document.getElementById("trackBase");
    const line = document.getElementById("trackLine");
    const dash = document.getElementById("trackDash");
    base.setAttribute("d", c.path);
    line.setAttribute("d", c.path);
    dash.setAttribute("d", c.path);

    const totalLen = line.getTotalLength();
    if (!REDUCED_MOTION) {
      line.style.strokeDasharray = `${totalLen}`;
      line.style.strokeDashoffset = `${totalLen}`;
      requestAnimationFrame(() => {
        line.style.transition = "stroke-dashoffset 0.75s cubic-bezier(0.16, 1, 0.3, 1)";
        line.style.strokeDashoffset = "0";
      });
    } else {
      line.style.strokeDasharray = "none";
      line.style.strokeDashoffset = "0";
    }

    const startPt = line.getPointAtLength(totalLen * c.startFraction);
    const startMarker = document.getElementById("startMarker");
    startMarker.setAttribute("cx", startPt.x);
    startMarker.setAttribute("cy", startPt.y);

    document.getElementById("circuitSectors").innerHTML = c.sectorSplits
      .map(
        (t, i) => `
        <div class="sector-box">
          <span>S${i + 1}</span>
          <strong>${t}</strong>
        </div>`
      )
      .join("");

    document.getElementById("circuitDossier").innerHTML = `
      <div>
        <div class="eyebrow" style="margin-bottom: 6px;">${c.country}</div>
        <h3 class="dossier-title">${c.name}</h3>
      </div>
      <p class="dossier-note">${c.note}</p>
      <div class="dossier-metrics">
        <div>
          <div class="dm-label">CAREER WINS</div>
          <div class="dm-val" style="color: var(--crimson-bright);">${c.wins}<small>× GP</small></div>
        </div>
        <div>
          <div class="dm-label">LENGTH</div>
          <div class="dm-val">${c.lengthKm}<small>KM</small></div>
        </div>
        <div>
          <div class="dm-label">CORNERS</div>
          <div class="dm-val">${c.corners}<small>TURNS</small></div>
        </div>
        <div>
          <div class="dm-label">PEAK SPEED</div>
          <div class="dm-val">${c.peakSpeed}<small>KM/H</small></div>
        </div>
      </div>
      <div>
        <div class="dm-label" style="margin-bottom: 4px;">WINNING YEARS</div>
        <div class="dossier-years">${c.winYears}</div>
      </div>`;

    drawTelemetryTrace(c);
  }

  function startPaceDotLoop() {
    const line = document.getElementById("trackLine");
    const dot = document.getElementById("paceDot");
    const halo = document.getElementById("paceHalo");
    let last = performance.now();

    const frame = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      try {
        const len = line.getTotalLength();
        if (len > 0) {
          const c = CIRCUITS.find((item) => item.id === state.circuitId) || CIRCUITS[0];
          if (!REDUCED_MOTION) {
            state.lapProgress = (state.lapProgress + dt * 0.115) % 1;
          } else {
            state.lapProgress = c.startFraction + 0.2;
          }
          const pt = line.getPointAtLength(
            ((c.startFraction + state.lapProgress) % 1) * len
          );
          dot.setAttribute("cx", pt.x);
          dot.setAttribute("cy", pt.y);
          halo.setAttribute("cx", pt.x);
          halo.setAttribute("cy", pt.y);
        }
      } catch {
        /* Path not ready */
      }
      if (!REDUCED_MOTION) state.lapRAF = requestAnimationFrame(frame);
    };
    state.lapRAF = requestAnimationFrame(frame);
  }

  /* Illustrative Qualifying Telemetry Canvas */
  function drawTelemetryTrace(circuit, phase = 0) {
    const canvas = document.getElementById("traceCanvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 900;
    const h = canvas.clientHeight || 150;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal guide lines
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(0, h * f);
      ctx.lineTo(w, h * f);
      ctx.stroke();
    });

    const seed = circuit.telemetrySeed || 1.5;
    const steps = 160;
    const speedPts = [];
    const thrPts = [];
    const brkPts = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * w;
      const wave =
        Math.sin(t * Math.PI * (4 + (seed % 3)) + seed + phase * 0.12) * 0.32 +
        Math.sin(t * Math.PI * 11 + seed * 2.1 + phase * 0.24) * 0.22 +
        Math.cos(t * Math.PI * 7 - seed + phase * 0.1) * 0.16;
      const speedNorm = Math.max(0.14, Math.min(0.95, 0.58 + wave));
      const thrNorm = speedNorm > 0.42 ? Math.min(1, (speedNorm - 0.18) * 1.35) : 0.1;
      const brkNorm = speedNorm < 0.38 ? Math.min(0.95, (0.42 - speedNorm) * 3.1) : 0;

      speedPts.push([x, h - speedNorm * (h - 22) - 10]);
      thrPts.push([x, h - thrNorm * (h - 22) - 10]);
      brkPts.push([x, h - brkNorm * (h - 22) - 10]);
    }

    // Throttle fill
    ctx.beginPath();
    ctx.moveTo(0, h);
    thrPts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = "rgba(34, 211, 122, 0.08)";
    ctx.fill();

    const strokeLine = (pts, color, width) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    strokeLine(thrPts, "rgba(34, 211, 122, 0.72)", 1.5);
    strokeLine(brkPts, "rgba(232, 13, 36, 0.85)", 1.6);
    strokeLine(speedPts, "#F4F6FA", 2.1);

    // Live cursor playhead
    const px = ((phase * 0.12) % 1) * w;
    ctx.strokeStyle = "rgba(245, 197, 24, 0.55)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function startTraceLoop() {
    if (REDUCED_MOTION) return;
    let last = performance.now();
    const loop = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      state.tracePhase += dt * 0.45;
      const c = CIRCUITS.find((item) => item.id === state.circuitId) || CIRCUITS[0];
      drawTelemetryTrace(c, state.tracePhase);
      state.traceRAF = requestAnimationFrame(loop);
    };
    state.traceRAF = requestAnimationFrame(loop);
  }

  /* ---------- 6. Records Bento Grid & Dossier Modal ---------- */
  function buildRpmGraphicMarkup(showLarge = false) {
    // Exact 2023 F1 season 22-race results: 19 wins (Saudi, Aus, Mia, Mon, Esp, Can, Aut, Gbr, Hun, Bel, Ned, Ita, Jpn, Qat, Usa, Mex, Bra, Lvs, Abu) vs 3 non-wins (Bahrain=win! Let's be exact!)
    // 2023 non-wins: R2 Saudi Arabia (P2), R4 Azerbaijan (P2), R15 Singapore (P5) => indices 1, 3, 14 (0-indexed out of 22)
    const nonWins = new Set([1, 3, 14]);
    const bars = Array.from({ length: 22 }, (_, i) =>
      `<span class="rpm-bar ${nonWins.has(i) ? "is-loss" : ""}" title="R${i + 1}: ${nonWins.has(i) ? "Non-win" : "P1 Victory"}"></span>`
    ).join("");
    return `
      <div class="rpm-card-bg" aria-hidden="true">
        <div class="rpm-leds">
          <span class="rpm-led rpm-led--g"></span><span class="rpm-led rpm-led--g"></span><span class="rpm-led rpm-led--g"></span><span class="rpm-led rpm-led--g"></span>
          <span class="rpm-led rpm-led--y"></span><span class="rpm-led rpm-led--y"></span><span class="rpm-led rpm-led--y"></span>
          <span class="rpm-led rpm-led--r"></span><span class="rpm-led rpm-led--r"></span><span class="rpm-led rpm-led--r"></span>
          <span class="rpm-led rpm-led--b"></span><span class="rpm-led rpm-led--b"></span>
        </div>
        <div class="rpm-bars" style="${showLarge ? "max-width: 520px; height: 96px;" : ""}">${bars}</div>
        <div class="rpm-caption">2023 · 22 ROUNDS · 19 VICTORIES (86.4%)</div>
      </div>`;
  }

  function renderRecordsBento() {
    const grid = document.getElementById("recordsBento");
    const photoCards = RECORD_DOSSIERS.map((d) => {
      const cls =
        d.span === "wide"
          ? "bento-card bento-card--wide"
          : d.span === "tall"
            ? "bento-card bento-card--tall"
            : "bento-card bento-card--std";
      const imgCls =
        d.id === "wet-masterclass"
          ? "bento-card__img bento-card__img--wet"
          : d.id === "tunnel-legacy"
            ? "bento-card__img bento-card__img--tunnel"
            : "bento-card__img";
      const visual = d.image
        ? `<img class="${imgCls}" src="${d.image}" alt="${d.title}" loading="lazy" />`
        : buildRpmGraphicMarkup(false);
      return `
        <button type="button" class="${cls}" data-dossier="${d.id}" data-cursor="DOSSIER" data-reveal>
          ${visual}
          <div class="bento-card__scrim"></div>
          <div class="bento-card__body">
            <div class="bento-card__kicker">${d.kicker}</div>
            <div class="bento-card__stat">${d.stat}</div>
            <div class="bento-card__title">${d.title}</div>
            <div class="bento-card__meta">
              <span>${d.meta}</span>
              <span>OPEN →</span>
            </div>
          </div>
        </button>`;
    }).join("");

    const statTiles = [
      { k: "MOST POINTS · SEASON", n: "575", d: "2023 World Championship benchmark" },
      { k: "MOST PODIUMS · SEASON", n: "21", d: "From 22 Grand Prix starts in 2023" },
      { k: "YOUNGEST STARTER", n: "17y 166d", d: "2015 Australian Grand Prix debut" },
      { k: "CAREER WIN RATE", n: "29.7%", d: "76 victories in 256 GP entries" }
    ]
      .map(
        (t) => `
        <div class="bento-stat-tile" data-reveal>
          <span class="bento-stat-tile__kicker">${t.k}</span>
          <span class="bento-stat-tile__num">${t.n}</span>
          <span class="bento-stat-tile__desc">${t.d}</span>
        </div>`
      )
      .join("");

    grid.innerHTML = photoCards + statTiles;

    grid.querySelectorAll("[data-dossier]").forEach((btn) => {
      mountLiveScene(btn, btn.dataset.dossier, { large: false });
      btn.addEventListener("click", () => {
        state.lastModalTrigger = btn;
        openDossierModal(btn.dataset.dossier);
      });
    });
  }

  function openDossierModal(id) {
    const d = RECORD_DOSSIERS.find((x) => x.id === id);
    if (!d) return;
    if (activeModalSceneCleanup) {
      activeModalSceneCleanup();
      activeModalSceneCleanup = null;
    }
    const mediaWrap = document.querySelector(".dossier-modal__media");
    mediaWrap.dataset.scene = id;
    if (d.image) {
      mediaWrap.innerHTML = `<img id="dossierModalImg" src="${d.image}" alt="${d.title}" />`;
    } else {
      mediaWrap.innerHTML = buildRpmGraphicMarkup(true);
    }
    document.getElementById("dossierModalKicker").textContent = d.kicker;
    document.getElementById("dossierModalTitle").textContent = d.title;
    document.getElementById("dossierModalMeta").textContent = `${d.stat} ${d.unit} · ${d.meta}`;
    document.getElementById("dossierModalStory").textContent = d.story;
    openModal("dossierModal");
    // Mount high-density live VFX after modal opens so dimensions measure cleanly
    requestAnimationFrame(() => {
      activeModalSceneCleanup = mountLiveScene(mediaWrap, id, { large: true });
    });
  }

  /* ---------- 7. Identity / Livery Archive Switcher ---------- */
  function renderArchive() {
    const tabs = document.getElementById("editionTabs");
    tabs.innerHTML = ARCHIVE_EDITIONS.map(
      (e) => `
        <button
          type="button"
          class="edition-tab ${e.id === state.editionId ? "is-active" : ""}"
          data-edition="${e.id}"
          role="tab"
          aria-selected="${e.id === state.editionId}"
        >
          <div class="edition-tab__yr">${e.year}</div>
          <div class="edition-tab__name">${e.label}</div>
        </button>`
    ).join("");

    const active =
      ARCHIVE_EDITIONS.find((e) => e.id === state.editionId) || ARCHIVE_EDITIONS[0];
    const idx = ARCHIVE_EDITIONS.findIndex((e) => e.id === active.id) + 1;
    const grid = document.getElementById("archiveGrid");
    grid.style.setProperty("--archive-accent", active.accent);
    grid.style.setProperty("--archive-glow", active.glow);

    document.getElementById("archiveImg").style.filter = `contrast(1.08) hue-rotate(${active.hueRotate})`;
    document.getElementById("archiveNumber").textContent = active.number;
    document.getElementById("archiveChassis").textContent = active.chassis.toUpperCase();
    document.getElementById("archiveYear").textContent = `${active.year} SPEC`;
    document.getElementById("archiveTag").textContent = active.label.toUpperCase();
    document.getElementById("archiveEyebrow").textContent = `Edition 0${idx} / 0${ARCHIVE_EDITIONS.length}`;
    document.getElementById("archiveTitle").textContent = active.title;
    document.getElementById("archiveDesc").textContent = active.description;

    tabs.querySelectorAll("[data-edition]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.editionId = btn.dataset.edition;
        sfx.tick(600 + Math.random() * 140, 0.04, 0.028);
        renderArchive();
      });
    });

    if (!archiveSceneMounted) {
      archiveSceneMounted = true;
      const stage = document.getElementById("archiveStage");
      mountLiveScene(stage, "archive-studio", {
        getAccent: () => {
          const cur =
            ARCHIVE_EDITIONS.find((e) => e.id === state.editionId) || ARCHIVE_EDITIONS[0];
          return cur.accent;
        }
      });
    }
  }

  /* ---------- 8. Ecosystem Strip ---------- */
  function renderEcosystem() {
    document.getElementById("ecosystemGrid").innerHTML = ECOSYSTEM.map(
      (e) => `
        <div class="eco-cell">
          <div class="eco-cell__name">${e.name}</div>
          <div class="eco-cell__role">${e.role}</div>
        </div>`
    ).join("");
  }

  /* ---------- 9. Modals & Inquiry Form ---------- */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
    sfx.tick(760, 0.04, 0.025);
    const closeBtn = modal.querySelector("[data-close-modal]");
    if (closeBtn) closeBtn.focus();
  }

  function closeAllModals() {
    if (activeModalSceneCleanup) {
      activeModalSceneCleanup();
      activeModalSceneCleanup = null;
    }
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) =>
      m.classList.remove("is-open")
    );
    document.body.classList.remove("modal-open");
    if (state.lastModalTrigger) {
      state.lastModalTrigger.focus();
      state.lastModalTrigger = null;
    }
  }

  function initModals() {
    document.querySelectorAll("[data-open-inquiry]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lastModalTrigger = btn;
        document.getElementById("inquiryForm").style.display = "flex";
        document.getElementById("inquirySuccess").style.display = "none";
        openModal("inquiryModal");
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeAllModals);
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
        toggleDrawer(false);
      }
    });

    const form = document.getElementById("inquiryForm");
    const errEl = document.getElementById("inqError");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const msg = form.message.value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || msg.length < 10) {
        errEl.textContent = "Please enter your name, a valid email, and a short brief (10+ characters).";
        errEl.style.display = "block";
        return;
      }
      errEl.style.display = "none";
      const ref = `DOSSIER #MV-${String(Math.floor(1000 + Math.random() * 8999))}`;
      document.getElementById("inquiryCode").textContent = ref;
      form.style.display = "none";
      form.reset();
      document.getElementById("inquirySuccess").style.display = "flex";
      sfx.lightsOut();
    });
  }

  /* ---------- 10. Header, Mobile Drawer, Scroll Progress & Spy ---------- */
  const drawer = document.getElementById("mobileDrawer");
  const menuToggle = document.getElementById("menuToggle");

  function toggleDrawer(open) {
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("modal-open", open);
  }

  function initNavigation() {
    menuToggle.addEventListener("click", () => toggleDrawer(true));
    document.getElementById("menuClose").addEventListener("click", () => toggleDrawer(false));
    drawer.querySelectorAll("[data-drawer-link]").forEach((el) => {
      el.addEventListener("click", () => toggleDrawer(false));
    });

    const sfxBtn = document.getElementById("sfxToggle");
    sfxBtn.addEventListener("click", () => {
      const on = sfx.toggle();
      sfxBtn.classList.toggle("is-on", on);
      sfxBtn.setAttribute("aria-pressed", String(on));
      document.getElementById("sfxText").textContent = on ? "SFX ON" : "SFX OFF";
    });

    const header = document.getElementById("siteHeader");
    const fill = document.getElementById("sectorProgress");
    const navAnchors = [...document.querySelectorAll("#navLinks a")];
    const sections = navAnchors
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        header.classList.toggle("is-scrolled", y > 40);
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        fill.style.width = `${docH > 0 ? Math.min(100, (y / docH) * 100) : 0}%`;

        let current = "";
        sections.forEach((sec) => {
          if (y >= sec.offsetTop - 220) current = `#${sec.id}`;
        });
        navAnchors.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === current)
        );
      },
      { passive: true }
    );
  }

  /* ---------- 11. Scroll Reveal Observer ---------- */
  function initReveals() {
    const els = document.querySelectorAll("[data-reveal]");
    if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ---------- 12. Custom Telemetry Cursor ---------- */
  function initCursor() {
    if (!window.matchMedia("(pointer: fine)").matches || REDUCED_MOTION) return;
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    const label = document.getElementById("cursorLabel");
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    window.addEventListener("pointermove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    });

    document.addEventListener("pointerleave", () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    });

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener("pointerover", (e) => {
      const labeled = e.target.closest("[data-cursor]");
      if (labeled) {
        label.textContent = labeled.dataset.cursor;
        ring.classList.add("is-label");
        ring.classList.remove("is-hover");
        return;
      }
      const interactive = e.target.closest("a, button, [role='button'], select, input, textarea");
      if (interactive) {
        label.textContent = "";
        ring.classList.add("is-hover");
        ring.classList.remove("is-label");
        return;
      }
      label.textContent = "";
      ring.classList.remove("is-hover", "is-label");
    });
  }

  /* ---------- 13. Live Hub Clocks ---------- */
  function initClocks() {
    const fmt = (tz) =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(new Date());

    const tick = () => {
      document.getElementById("clockZan").textContent = fmt("Europe/Amsterdam");
      document.getElementById("clockMon").textContent = fmt("Europe/Monaco");
      document.getElementById("clockMk").textContent = fmt("Europe/London");
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Boot ---------- */
  function boot() {
    renderHeroStats();
    renderProfile();
    renderCareerChart();
    renderSeasonSpotlight();
    renderSeasonScrubber();
    initCareerControls();
    renderCircuitList();
    updateCircuitStage();
    startPaceDotLoop();
    startTraceLoop();
    renderRecordsBento();
    renderArchive();
    renderEcosystem();
    initModals();
    initNavigation();
    initHeroParallax();
    initHeroLiveRain();
    initReveals();
    initCursor();
    initClocks();
    initPreloader();

    window.addEventListener("resize", () => {
      const c = CIRCUITS.find((item) => item.id === state.circuitId) || CIRCUITS[0];
      drawTelemetryTrace(c, state.tracePhase);
    });
  }

  boot();
})(window);
