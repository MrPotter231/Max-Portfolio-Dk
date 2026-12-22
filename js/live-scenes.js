/* =====================================================================
   MAX VERSTAPPEN — REAL-TIME 60FPS LIVE VISUAL SCENES ENGINE
   Optical particles, physics sparks, vortex rain, ECU telemetry,
   volumetric tunnel light shafts, and studio dry-ice atmosphere.
   Auto-pauses offscreen via IntersectionObserver; respects reduced motion.
   ===================================================================== */
(function (global) {
  "use strict";

  const LIVE_REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ROUND_LABELS_2023 = [
    "R01 BAH · P1", "R02 SAU · P2", "R03 AUS · P1", "R04 AZE · P2",
    "R05 MIA · P1", "R06 MON · P1", "R07 ESP · P1", "R08 CAN · P1",
    "R09 AUT · P1", "R10 GBR · P1", "R11 HUN · P1", "R12 BEL · P1",
    "R13 NED · P1", "R14 ITA · P1", "R15 SIN · P5", "R16 JPN · P1",
    "R17 QAT · P1", "R18 USA · P1", "R19 MEX · P1", "R20 BRA · P1",
    "R21 LVS · P1", "R22 ABU · P1"
  ];

  const NON_WINS_2023 = new Set([1, 3, 14]);

  function hexToRgb(hex) {
    const clean = (hex || "#E80D24").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function attachVisibilityLoop(container, onFrame) {
    let rafId = null;
    let visible = true;
    let destroyed = false;
    let last = performance.now();

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              visible = entries[0].isIntersecting;
            },
            { threshold: 0.02 }
          )
        : null;

    if (io) io.observe(container);

    const tick = (now) => {
      if (destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (visible && !LIVE_REDUCED_MOTION) onFrame(dt, now);
      if (!LIVE_REDUCED_MOTION) rafId = requestAnimationFrame(tick);
    };

    if (!LIVE_REDUCED_MOTION) {
      rafId = requestAnimationFrame(tick);
    } else {
      onFrame(0.016, performance.now());
    }

    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (io) io.disconnect();
    };
  }

  function makeCanvas(container, className = "live-fx-canvas") {
    const canvas = document.createElement("canvas");
    canvas.className = className;
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = container.clientWidth || 640;
      h = container.clientHeight || 360;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro =
      "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(container);
    else window.addEventListener("resize", resize);

    return {
      canvas,
      ctx,
      getSize: () => ({ w, h }),
      cleanup: () => {
        if (ro) ro.disconnect();
        else window.removeEventListener("resize", resize);
        canvas.remove();
      }
    };
  }

  /* ---------------------------------------------------------------------
     1. NIGHT RACE — Animate the EXISTING flames/sparks behind the rear wheel
        Uses a masked duplicate of night-race.jpg with live SVG turbulence
        displacement flowing backward-left, plus tightly locked rear-only
        continuation sparks (never spawning over the tires or front floor).
     --------------------------------------------------------------------- */
  let nightFilterSeq = 0;

  function mountNightSparks(container, large = false) {
    const baseImg = container.querySelector("img");
    const imgSrc = baseImg ? baseImg.getAttribute("src") : "assets/images/night-race.jpg";
    const filterId = `nfxFlameFlow_${++nightFilterSeq}`;

    // Build inline SVG filter whose noise drifts backward-left across the existing flame pixels
    const svgNS = "http://www.w3.org/2000/svg";
    const svgDefs = document.createElementNS(svgNS, "svg");
    svgDefs.setAttribute("aria-hidden", "true");
    svgDefs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    svgDefs.innerHTML = `
      <defs>
        <filter id="${filterId}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.028 0.065"
            numOctaves="2"
            seed="7"
            result="rawNoise"
          />
          <feOffset in="rawNoise" dx="0" dy="0" result="flowNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="flowNoise"
            scale="${large ? 11 : 7}"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    `;
    container.appendChild(svgDefs);
    const feOffset = svgDefs.querySelector("feOffset");
    const feTurb = svgDefs.querySelector("feTurbulence");
    const feDisp = svgDefs.querySelector("feDisplacementMap");

    // Shared camera-synced overlay holding masked copies of the EXACT existing flames
    const overlay = document.createElement("div");
    overlay.className = "live-overlay live-overlay--night";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <img class="nfx-plume-flow" src="${imgSrc}" alt="" style="filter: url(#${filterId}) brightness(1.16) contrast(1.12);" />
      <img class="nfx-plume-flicker" src="${imgSrc}" alt="" />
      <div class="nfx-flame-sweep"></div>
      <div class="nfx-underfloor"></div>
      <div class="nfx-exhaust-mist"></div>
      <div class="nfx-floodlight nfx-floodlight--1"></div>
      <div class="nfx-floodlight nfx-floodlight--2"></div>
      <div class="nfx-floodlight nfx-floodlight--3"></div>
    `;
    container.appendChild(overlay);

    const flickerImg = overlay.querySelector(".nfx-plume-flicker");

    const { ctx, getSize, cleanup } = makeCanvas(container);
    // Subtle continuation sparks launched STRICTLY from the real rear-diffuser spark zone
    const count = large ? 48 : 34;

    const spawnSpark = (w, h, prewarm = false) => {
      // Locked behind the rear wheel rim / diffuser exit ONLY (x: 26%..31.6%, y: 60%..66%)
      const ox = w * (0.265 + Math.random() * 0.052);
      const oy = h * (0.605 + Math.random() * 0.052);
      const speed = (large ? 210 : 145) + Math.random() * (large ? 280 : 195);
      // Fan strictly backward-left (176° .. 232°) matching the existing spark cone in night-race.jpg
      const angle = (176 + Math.random() * 56) * (Math.PI / 180);
      const sp = {
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.85,
        life: 0,
        maxLife: 0.24 + Math.random() * 0.44,
        len: 0.02 + Math.random() * 0.028,
        size: 0.75 + Math.random() * 1.25,
        hot: Math.random() > 0.35
      };
      if (prewarm) {
        const t = Math.random() * sp.maxLife * 0.8;
        sp.x += sp.vx * t;
        sp.y += sp.vy * t + 0.5 * 140 * t * t;
        sp.vy += 140 * t;
        sp.life = t;
      }
      return sp;
    };

    let init = getSize();
    const sparks = Array.from({ length: count }, () => spawnSpark(init.w, init.h, true));

    // Fine drifting warm smoke strictly behind the rear wing & plume (x: 8%..30%, y: 40%..64%)
    const smoke = Array.from({ length: 12 }, () => ({
      x: init.w * (0.1 + Math.random() * 0.19),
      y: init.h * (0.42 + Math.random() * 0.22),
      vx: -32 - Math.random() * 44,
      vy: -14 - Math.random() * 20,
      r: 18 + Math.random() * 28,
      alpha: 0.03 + Math.random() * 0.045,
      life: Math.random()
    }));

    let elapsed = 0;

    const stopLoop = attachVisibilityLoop(container, (dt, now) => {
      elapsed += dt;
      const { w, h } = getSize();
      ctx.clearRect(0, 0, w, h);

      // Seamless, zero-snap organic flame distortion of the real spark plume
      const flowDx = Math.sin(elapsed * 2.6) * 18 + Math.sin(elapsed * 5.1) * 7;
      const flowDy = Math.cos(elapsed * 3.1) * 11 + Math.sin(elapsed * 4.3) * 5;
      feOffset.setAttribute("dx", flowDx.toFixed(2));
      feOffset.setAttribute("dy", flowDy.toFixed(2));
      const pulseScale = (large ? 9.5 : 6.2) + Math.sin(now * 0.011) * 2.4 + Math.sin(now * 0.023) * 1.2;
      feDisp.setAttribute("scale", pulseScale.toFixed(2));
      const freqX = 0.024 + Math.sin(now * 0.0024) * 0.005;
      const freqY = 0.062 + Math.cos(now * 0.0033) * 0.01;
      feTurb.setAttribute("baseFrequency", `${freqX.toFixed(4)} ${freqY.toFixed(4)}`);

      // Flicker ONLY the real hot white-orange ignition core behind the rear edge
      const flick = 0.26 + 0.22 * Math.sin(now * 0.014) + 0.16 * Math.sin(now * 0.031 + 1.2);
      flickerImg.style.opacity = Math.max(0.08, Math.min(0.68, flick)).toFixed(3);

      // Soft rear-wake smoke wisps illuminated by the existing sparks
      for (let i = 0; i < smoke.length; i++) {
        const s = smoke[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life += dt * 0.5;
        if (s.life > 1 || s.x < -s.r) {
          s.x = w * (0.24 + Math.random() * 0.07);
          s.y = h * (0.5 + Math.random() * 0.16);
          s.life = 0;
          s.r = (large ? 26 : 18) + Math.random() * 26;
        }
        const env = Math.sin(s.life * Math.PI);
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        grad.addColorStop(0, `rgba(255, 165, 100, ${(s.alpha * env).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 110, 40, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle continuation sparks strictly traveling left of the rear tire edge
      ctx.lineCap = "round";
      for (let i = 0; i < sparks.length; i++) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.x < w * 0.02 || p.y < h * 0.28 || p.y > h * 0.78) {
          sparks[i] = spawnSpark(w, h, false);
          continue;
        }
        p.vy += 130 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Hard clamp so sparks bounce on tarmac behind the car and never cross over the tires
        const groundY = h * 0.715;
        if (p.y > groundY && p.vy > 0) {
          p.y = groundY;
          p.vy *= -0.45 - Math.random() * 0.2;
          p.vx *= 0.88;
        }

        const t = 1 - p.life / p.maxLife;
        const tailX = p.x - p.vx * p.len;
        const tailY = p.y - p.vy * p.len;
        const g = Math.round(p.hot ? 175 + 80 * t : 115 + 100 * t);
        const b = Math.round(p.hot ? 55 + 150 * t * t : 20 + 45 * t * t);

        ctx.strokeStyle = `rgba(255, ${g}, ${b}, ${(t * 0.78).toFixed(3)})`;
        ctx.lineWidth = p.size * (0.45 + 0.55 * t);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    });

    return () => {
      stopLoop();
      cleanup();
      overlay.remove();
      svgDefs.remove();
    };
  }

  /* ---------------------------------------------------------------------
     2. WET RACE AERIAL — High-Speed Roostertail Vortex & ERS LED Strobe
     --------------------------------------------------------------------- */
  function mountWetSpray(container, large = false) {
    const overlay = document.createElement("div");
    overlay.className = "live-overlay live-overlay--wet";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="wfx-ers-core"></div>
      <div class="wfx-ers-floor"></div>
      <div class="wfx-mist wfx-mist--left"></div>
      <div class="wfx-mist wfx-mist--right"></div>
    `;
    container.appendChild(overlay);

    const { ctx, getSize, cleanup } = makeCanvas(container);
    const count = large ? 130 : 95;

    const makeDrop = (w, h, prewarm = false) => {
      const type = Math.random();
      // 0 = ambient rain streak rushing past, 1 = left roostertail vortex, 2 = right roostertail vortex
      if (type < 0.44) {
        return {
          kind: "rain",
          x: Math.random() * w,
          y: prewarm ? Math.random() * h : -Math.random() * 60,
          vx: (Math.random() - 0.5) * 18,
          vy: 680 + Math.random() * 480,
          len: 26 + Math.random() * 38,
          alpha: 0.14 + Math.random() * 0.16,
          width: 0.8 + Math.random() * 0.6
        };
      }
      const side = type < 0.72 ? -1 : 1;
      const sp = {
        kind: "spray",
        side,
        x: w * (0.5 + side * (0.14 + Math.random() * 0.08)),
        y: h * (0.48 + Math.random() * 0.18),
        vx: side * (55 + Math.random() * 145),
        vy: 260 + Math.random() * 340,
        r: 1.1 + Math.random() * 2.6,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.65
      };
      if (prewarm) {
        const t = Math.random() * sp.maxLife;
        sp.x += sp.vx * t;
        sp.y += sp.vy * t;
        sp.life = t;
      }
      return sp;
    };

    let init = getSize();
    const particles = Array.from({ length: count }, () => makeDrop(init.w, init.h, true));

    const stopLoop = attachVisibilityLoop(container, (dt, now) => {
      const { w, h } = getSize();
      ctx.clearRect(0, 0, w, h);

      // Tail-light position centered on the rear rain light of wet-race.jpg
      const lx = w * 0.498;
      const ly = h * (large ? 0.67 : 0.635);
      const pulse = 0.65 + 0.35 * Math.pow(Math.abs(Math.sin(now * 0.0046)), 1.4);

      ctx.lineCap = "round";
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.kind === "rain") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > h + 50) {
            particles[i] = makeDrop(w, h, false);
            particles[i].kind = "rain";
            particles[i].y = -20;
            continue;
          }
          const dL = Math.hypot(p.x - lx, p.y - ly);
          const red = Math.max(0, 1 - dL / (w * 0.25)) * pulse;
          ctx.strokeStyle = `rgba(${210 + Math.round(45 * red)}, ${Math.round(224 * (1 - red * 0.72))}, ${Math.round(240 * (1 - red * 0.8))}, ${(p.alpha + red * 0.32).toFixed(3)})`;
          ctx.lineWidth = p.width + red * 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.04, p.y + p.len);
          ctx.stroke();
        } else {
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx += p.side * 42 * dt; // vortex flares outward behind diffuser
          if (p.life >= p.maxLife || p.y > h + 30) {
            const fresh = makeDrop(w, h, false);
            fresh.kind = "spray";
            fresh.side = Math.random() < 0.5 ? -1 : 1;
            fresh.x = w * (0.5 + fresh.side * (0.12 + Math.random() * 0.09));
            fresh.y = h * (0.48 + Math.random() * 0.16);
            fresh.vx = fresh.side * (55 + Math.random() * 145);
            fresh.vy = 260 + Math.random() * 340;
            fresh.r = 1.1 + Math.random() * 2.6;
            fresh.life = 0;
            fresh.maxLife = 0.55 + Math.random() * 0.65;
            particles[i] = fresh;
            continue;
          }
          const t = 1 - p.life / p.maxLife;
          const dL = Math.hypot(p.x - lx, p.y - ly);
          const red = Math.max(0, 1 - dL / (w * 0.28)) * pulse;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2);
          if (red > 0.12) {
            grad.addColorStop(0, `rgba(255, ${Math.round(90 + 90 * (1 - red))}, ${Math.round(70 + 80 * (1 - red))}, ${(t * (0.28 + red * 0.35)).toFixed(3)})`);
          } else {
            grad.addColorStop(0, `rgba(220, 232, 246, ${(t * 0.24).toFixed(3)})`);
          }
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    return () => {
      stopLoop();
      cleanup();
      overlay.remove();
    };
  }

  /* ---------------------------------------------------------------------
     3. RPM TELEMETRY ECU — Live Shift-Light Chase + Gear + 22-Round Scan
     --------------------------------------------------------------------- */
  function mountRpmTelemetry(container) {
    const leds = [...container.querySelectorAll(".rpm-led")];
    const bars = [...container.querySelectorAll(".rpm-bar")];
    if (!leds.length && !bars.length) return () => {};

    const hud = document.createElement("div");
    hud.className = "rpm-live-hud";
    hud.setAttribute("aria-hidden", "true");
    hud.innerHTML = `
      <span class="ecu-chip"><small>GEAR</small><strong data-ecu-gear>7</strong></span>
      <span class="ecu-chip"><small>RPM</small><strong data-ecu-rpm>11,840</strong></span>
      <span class="ecu-chip"><small>KM/H</small><strong data-ecu-spd>318</strong></span>
      <span class="ecu-chip ecu-chip--round"><strong data-ecu-rnd>R01 BAH · P1</strong></span>
    `;
    const host = container.querySelector(".rpm-card-bg") || container;
    host.insertBefore(hud, host.querySelector(".rpm-caption") || null);

    // Add subtle glass scanline overlay
    const scan = document.createElement("div");
    scan.className = "rpm-scanline";
    scan.setAttribute("aria-hidden", "true");
    host.appendChild(scan);

    const elGear = hud.querySelector("[data-ecu-gear]");
    const elRpm = hud.querySelector("[data-ecu-rpm]");
    const elSpd = hud.querySelector("[data-ecu-spd]");
    const elRnd = hud.querySelector("[data-ecu-rnd]");

    let simTime = 0;
    let lastRoundIdx = -1;
    const gearRanges = [
      { g: 3, minSpd: 118, maxSpd: 164, dur: 1.0 },
      { g: 4, minSpd: 164, maxSpd: 208, dur: 1.1 },
      { g: 5, minSpd: 208, maxSpd: 249, dur: 1.2 },
      { g: 6, minSpd: 249, maxSpd: 284, dur: 1.35 },
      { g: 7, minSpd: 284, maxSpd: 314, dur: 1.55 },
      { g: 8, minSpd: 314, maxSpd: 338, dur: 2.0 }
    ];
    const cycleDur = gearRanges.reduce((acc, g) => acc + g.dur, 0) + 1.0;

    const stopLoop = attachVisibilityLoop(container, (dt, now) => {
      simTime += dt;
      const tCycle = simTime % cycleDur;

      // Determine gear, RPM & speed
      let acc = 0;
      let activeGear = gearRanges[0];
      let gProg = 0;
      let braking = false;

      for (const gr of gearRanges) {
        if (tCycle < acc + gr.dur) {
          activeGear = gr;
          gProg = (tCycle - acc) / gr.dur;
          break;
        }
        acc += gr.dur;
        activeGear = gr;
        gProg = 1;
      }
      if (tCycle >= cycleDur - 1.0) {
        braking = true;
        gProg = 1 - (tCycle - (cycleDur - 1.0));
      }

      const rpmVal = braking
        ? Math.round(7800 + gProg * 4200)
        : Math.round(9200 + gProg * 3350);
      const spdVal = braking
        ? Math.round(118 + gProg * 220)
        : Math.round(activeGear.minSpd + gProg * (activeGear.maxSpd - activeGear.minSpd));

      elGear.textContent = braking ? "BRK" : String(activeGear.g);
      elRpm.textContent = rpmVal.toLocaleString("en-US");
      elSpd.textContent = String(spdVal);

      // Light up LED shift bar progressively with real shift-flash at peak RPM
      const litCount = Math.round(((rpmVal - 8800) / 3700) * leds.length);
      const flash = rpmVal > 12250 && Math.floor(now / 65) % 2 === 0;
      leds.forEach((led, idx) => {
        const on = flash || idx < litCount;
        led.style.animation = "none";
        led.style.opacity = on ? "1" : "0.14";
        led.style.transform = on && idx >= 10 ? "scale(1.15)" : "scale(1)";
      });

      // Sweep round spotlight across the 22-round 2023 victory matrix
      if (bars.length === 22) {
        const rndIdx = Math.floor(simTime * 1.45) % 22;
        if (rndIdx !== lastRoundIdx) {
          lastRoundIdx = rndIdx;
          bars.forEach((b, i) => {
            b.classList.toggle("is-scan", i === rndIdx);
          });
          elRnd.textContent = ROUND_LABELS_2023[rndIdx];
          elRnd.style.color = NON_WINS_2023.has(rndIdx) ? "#9BA5B8" : "#F5C518";
        }
      }
    });

    return () => {
      stopLoop();
      hud.remove();
      scan.remove();
    };
  }

  /* ---------------------------------------------------------------------
     4. TUNNEL WALK — Volumetric Floodlight Shafts + Rolling Smoke + Dust
     --------------------------------------------------------------------- */
  function mountTunnelAtmosphere(container, large = false) {
    const overlay = document.createElement("div");
    overlay.className = "live-overlay live-overlay--tunnel";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="tfx-ray tfx-ray--left"></div>
      <div class="tfx-ray tfx-ray--right"></div>
      <div class="tfx-glare"></div>
      <div class="tfx-anamorphic"></div>
      <div class="tfx-smoke tfx-smoke--1"></div>
      <div class="tfx-smoke tfx-smoke--2"></div>
      <div class="tfx-curb-glow"></div>
    `;
    container.appendChild(overlay);

    const { ctx, getSize, cleanup } = makeCanvas(container);
    const count = large ? 62 : 42;
    let init = getSize();

    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * init.w,
      y: Math.random() * init.h,
      vx: -10 + Math.random() * 24,
      vy: -6 - Math.random() * 14,
      r: 0.9 + Math.random() * 2.4,
      alpha: 0.14 + Math.random() * 0.34,
      warm: Math.random() > 0.52,
      phase: Math.random() * Math.PI * 2
    }));

    const stopLoop = attachVisibilityLoop(container, (dt, now) => {
      const { w, h } = getSize();
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;

        // Stronger shimmer near the bright tunnel mouth (center-right)
        const distGlow = Math.hypot(m.x - w * 0.72, m.y - h * 0.5);
        const boost = Math.max(0, 1 - distGlow / (w * 0.55));
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.0022 + m.phase);
        const a = Math.min(0.85, (m.alpha + boost * 0.32) * twinkle);

        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.4);
        if (m.warm) {
          grad.addColorStop(0, `rgba(255, 224, 178, ${a.toFixed(3)})`);
        } else {
          grad.addColorStop(0, `rgba(218, 234, 255, ${a.toFixed(3)})`);
        }
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    return () => {
      stopLoop();
      cleanup();
      overlay.remove();
    };
  }

  /* ---------------------------------------------------------------------
     5. ARCHIVE STUDIO CAR — Dynamic Edition Fog, Light Sweep & Embers
     --------------------------------------------------------------------- */
  function mountArchiveStudio(container, getAccentHex) {
    const overlay = document.createElement("div");
    overlay.className = "live-overlay live-overlay--studio";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="afx-sweep"></div>
      <div class="afx-fog afx-fog--1"></div>
      <div class="afx-fog afx-fog--2"></div>
      <div class="afx-underglow"></div>
    `;
    container.appendChild(overlay);

    const { ctx, getSize, cleanup } = makeCanvas(container);
    let init = getSize();

    const embers = Array.from({ length: 48 }, () => ({
      x: Math.random() * init.w,
      y: Math.random() * init.h,
      vx: 10 + Math.random() * 24,
      vy: -14 - Math.random() * 28,
      r: 0.9 + Math.random() * 2.3,
      life: Math.random(),
      speed: 0.14 + Math.random() * 0.24
    }));

    const stopLoop = attachVisibilityLoop(container, (dt) => {
      const { w, h } = getSize();
      ctx.clearRect(0, 0, w, h);
      const { r, g, b } = hexToRgb(getAccentHex ? getAccentHex() : "#E80D24");

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.life += dt * e.speed;
        if (e.life > 1 || e.y < -10 || e.x > w + 10) {
          e.x = Math.random() * w;
          e.y = h * (0.62 + Math.random() * 0.42);
          e.life = 0;
        }
        const env = Math.sin(e.life * Math.PI);
        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 2.6);
        grad.addColorStop(0, `rgba(${Math.min(255, r + 55)}, ${Math.min(255, g + 55)}, ${Math.min(255, b + 55)}, ${(env * 0.65).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    return () => {
      stopLoop();
      cleanup();
      overlay.remove();
    };
  }

  /* ---------------------------------------------------------------------
     6. HELMET STUDIO — 3D Tilt, Live Iridescent Visor Glare,
        Passing Pit-Lane Bokeh, Studio Dust & Interactive FIA Spec Pins
     --------------------------------------------------------------------- */
  const HELMET_HOTSPOTS = [
    {
      id: "shell",
      label: "SHELL",
      x: 49,
      y: 26.5,
      code: "FIA 8860-2018",
      title: "Carbon / Zylon Shell",
      detail: "Multi-layer ballistic carbon-composite weave engineered for 300+ km/h impact protection at ~1,250 g."
    },
    {
      id: "spoiler",
      label: "AERO",
      x: 74,
      y: 31.5,
      code: "REAR STABILIZER",
      title: "Aero Trim Spoiler",
      detail: "Molded exposed-carbon rear lip directs cockpit wake smoothly into the engine airbox to eliminate buffeting."
    },
    {
      id: "visor",
      label: "VISOR",
      x: 35,
      y: 49.5,
      code: "IRIDIUM SHIELD",
      title: "Optical Tear-Off Visor",
      detail: "Anti-fog polycarbonate shield layered with rapid-strip tear-offs for heavy spray and twilight glare."
    },
    {
      id: "comms",
      label: "COMMS",
      x: 78.5,
      y: 59.5,
      code: "TETHER & AUDIO",
      title: "HANS Anchor & Radio",
      detail: "Titanium neck-restraint studs paired with custom molded noise-canceling earpieces for pit-wall telemetry."
    }
  ];

  function mountHelmetStudio(container) {
    container.classList.add("is-helmet-live");

    const overlay = document.createElement("div");
    overlay.className = "live-overlay live-overlay--helmet";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="hfx-bokeh hfx-bokeh--red"></div>
      <div class="hfx-bokeh hfx-bokeh--amber"></div>
      <div class="hfx-mist"></div>
      <div class="hfx-rim-aura"></div>
      <div class="hfx-shell-glare" id="hfxShellGlare"></div>
      <div class="hfx-visor-sheen" id="hfxVisorSheen"></div>
    `;
    container.appendChild(overlay);

    const shellGlare = overlay.querySelector(".hfx-shell-glare");
    const visorSheen = overlay.querySelector(".hfx-visor-sheen");

    // Studio micro-dust motes catching cool top key light & warm crimson rim
    const { ctx, getSize, cleanup } = makeCanvas(container);
    let init = getSize();
    const motes = Array.from({ length: 38 }, () => ({
      x: Math.random() * init.w,
      y: Math.random() * init.h,
      vx: -6 + Math.random() * 14,
      vy: -8 - Math.random() * 12,
      r: 0.7 + Math.random() * 1.9,
      alpha: 0.14 + Math.random() * 0.34,
      tone: Math.random() < 0.3 ? "red" : Math.random() < 0.55 ? "gold" : "cool",
      phase: Math.random() * Math.PI * 2
    }));

    // Interactive FIA spec hotspot pins + top-left floating telemetry card
    const pinsLayer = document.createElement("div");
    pinsLayer.className = "hfx-pins-layer";
    pinsLayer.innerHTML = `
      <div class="hfx-spec-card" id="hfxSpecCard" aria-live="polite">
        <div class="hfx-spec-card__code" id="hfxSpecCode"></div>
        <div class="hfx-spec-card__title" id="hfxSpecTitle"></div>
        <p class="hfx-spec-card__detail" id="hfxSpecDetail"></p>
      </div>
      ${HELMET_HOTSPOTS.map(
        (h) => `
        <button
          type="button"
          class="hfx-pin"
          data-pin="${h.id}"
          style="left: ${h.x}%; top: ${h.y}%;"
          aria-label="${h.title}: ${h.code}"
          aria-expanded="false"
        >
          <span class="hfx-pin__ring"></span>
          <span class="hfx-pin__dot"></span>
          <span class="hfx-pin__tag">${h.label}</span>
        </button>`
      ).join("")}
    `;
    container.appendChild(pinsLayer);

    const specCard = pinsLayer.querySelector("#hfxSpecCard");
    const specCode = pinsLayer.querySelector("#hfxSpecCode");
    const specTitle = pinsLayer.querySelector("#hfxSpecTitle");
    const specDetail = pinsLayer.querySelector("#hfxSpecDetail");
    const pinButtons = [...pinsLayer.querySelectorAll(".hfx-pin")];
    let pinnedId = null;

    const showSpec = (id) => {
      const h = HELMET_HOTSPOTS.find((item) => item.id === id);
      if (!h) {
        specCard.classList.remove("is-open");
        pinButtons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-expanded", "false");
        });
        return;
      }
      specCode.textContent = h.code;
      specTitle.textContent = h.title;
      specDetail.textContent = h.detail;
      specCard.classList.add("is-open");
      pinButtons.forEach((b) => {
        const active = b.dataset.pin === id;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-expanded", String(active));
      });
    };

    pinButtons.forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        if (!pinnedId) showSpec(btn.dataset.pin);
      });
      btn.addEventListener("focus", () => showSpec(btn.dataset.pin));
      btn.addEventListener("mouseleave", () => {
        if (!pinnedId) showSpec(null);
      });
      btn.addEventListener("blur", () => {
        if (!pinnedId) showSpec(null);
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        pinnedId = pinnedId === btn.dataset.pin ? null : btn.dataset.pin;
        showSpec(pinnedId);
      });
    });

    const onOutsideClick = () => {
      if (pinnedId) {
        pinnedId = null;
        showSpec(null);
      }
    };
    container.addEventListener("click", onOutsideClick);

    // Smooth 3D perspective tilt + live cursor-tracked iridescent visor reflection
    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let glareX = 36;
    let glareY = 38;
    let curGx = 36;
    let curGy = 38;

    const onPointerMove = (e) => {
      const r = container.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      targetRy = (nx - 0.5) * 11; // tilt Y up to ±5.5deg
      targetRx = (0.5 - ny) * 9;  // tilt X up to ±4.5deg
      glareX = nx * 100;
      glareY = ny * 100;
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      glareX = 36;
      glareY = 38;
    };

    if (window.matchMedia("(pointer: fine)").matches && !LIVE_REDUCED_MOTION) {
      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerleave", onPointerLeave);
    }

    const stopLoop = attachVisibilityLoop(container, (dt, now) => {
      const { w, h } = getSize();
      ctx.clearRect(0, 0, w, h);

      // Smooth inertial tilt & specular glide
      curRx += (targetRx - curRx) * 0.1;
      curRy += (targetRy - curRy) * 0.1;
      curGx += (glareX - curGx) * 0.12;
      curGy += (glareY - curGy) * 0.12;

      if (!LIVE_REDUCED_MOTION) {
        container.style.transform = `perspective(1100px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
        shellGlare.style.background = `radial-gradient(circle at ${curGx.toFixed(1)}% ${curGy.toFixed(1)}%, rgba(255, 255, 255, 0.14) 0%, rgba(232, 13, 36, 0.06) 24%, transparent 56%)`;
        const visorShift = (curGx - 50) * 1.15;
        visorSheen.style.backgroundPosition = `${(50 + visorShift).toFixed(1)}% 50%`;
      }

      // Floating studio dust motes catching key & rim lighting
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -8) { m.y = h + 8; m.x = Math.random() * w; }
        if (m.x < -8) m.x = w + 8;
        if (m.x > w + 8) m.x = -8;
        const tw = 0.55 + 0.45 * Math.sin(now * 0.002 + m.phase);
        const a = (m.alpha * tw).toFixed(3);
        ctx.fillStyle =
          m.tone === "red"
            ? `rgba(255, 86, 86, ${a})`
            : m.tone === "gold"
              ? `rgba(245, 205, 92, ${a})`
              : `rgba(218, 232, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    return () => {
      stopLoop();
      cleanup();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("click", onOutsideClick);
      container.style.transform = "";
      overlay.remove();
      pinsLayer.remove();
    };
  }

  /* ---------- Unified Mount API ---------- */
  function mountLiveScene(container, sceneType, opts = {}) {
    if (!container) return () => {};
    const large = Boolean(opts.large);
    switch (sceneType) {
      case "night-sparks":
        return mountNightSparks(container, large);
      case "wet-masterclass":
        return mountWetSpray(container, large);
      case "cockpit-precision":
        return mountRpmTelemetry(container);
      case "tunnel-legacy":
        return mountTunnelAtmosphere(container, large);
      case "archive-studio":
        return mountArchiveStudio(container, opts.getAccent);
      case "helmet-studio":
        return mountHelmetStudio(container);
      default:
        return () => {};
    }
  }

  global.MVPortfolio = global.MVPortfolio || {};
  global.MVPortfolio.mountLiveScene = mountLiveScene;
})(window);
