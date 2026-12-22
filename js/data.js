/* =====================================================================
   MAX VERSTAPPEN — VERIFIED CAREER DATASET (THROUGH END OF 2026 SEASON)
   Note: Telemetry speed/throttle/brake curves are illustrative profiles
   shaped to each circuit's corner count and straight lengths.
   ===================================================================== */
(function (global) {
  "use strict";

  const DRIVER_PROFILE = {
    firstName: "MAX",
    lastName: "VERSTAPPEN",
    fullName: "Max Emilian Verstappen",
    currentNumber: "03",
    numberHistory: "#33 (2015–21) · #01 (2022–25) · #03 (2026)",
    tagline: "Four-time Formula 1 World Champion. Built for the absolute limit.",
    manifesto:
      "Twelve seasons in Formula 1 have forged a singular standard: zero hesitation on lap one, relentless metronomic precision on lap fifty, and total command when the rain arrives. From the youngest starter in Grand Prix history to the sport's most dominant single-season benchmark, every statistic is secondary to one pursuit — winning.",
    stats: [
      { label: "WDC TITLES", value: 4, decimals: 0, accent: "gold", suffix: "×", detail: "2021–2024" },
      { label: "GP WINS", value: 76, decimals: 0, accent: "crimson", suffix: "", detail: "ALL-TIME ELITE" },
      { label: "POLE POSITIONS", value: 51, decimals: 0, accent: "default", suffix: "", detail: "ONE-LAP PACE" },
      { label: "PODIUMS", value: 141, decimals: 0, accent: "default", suffix: "", detail: "55.1% RATE" },
      { label: "FASTEST LAPS", value: 39, decimals: 0, accent: "default", suffix: "", detail: "PEAK TEMPO" },
      { label: "CAREER POINTS", value: 3785.5, decimals: 1, accent: "default", suffix: "", detail: "256 ENTRIES" }
    ],
    specs: [
      { key: "BORN", value: "30 September 1997 · Hasselt, Belgium" },
      { key: "NATIONALITY", value: "Dutch" },
      { key: "F1 DEBUT", value: "2015 Australian GP · 17y 166d" },
      { key: "FIRST VICTORY", value: "2016 Spanish GP · 18y 228d" },
      { key: "2026 TEAM", value: "Oracle Red Bull Racing (Ford)" },
      { key: "2026 CHASSIS", value: "RB22 · Car #03" },
      { key: "CAREER ENTRIES", value: "256 Grand Prix Entries" },
      { key: "SIM RACING", value: "Team Redline" }
    ]
  };

  const SEASONS = [
    {
      year: 2015,
      team: "Scuderia Toro Rosso",
      chassis: "STR10",
      number: "33",
      position: 12,
      positionLabel: "P12",
      isTitle: false,
      wins: 0,
      poles: 0,
      podiums: 0,
      points: 49,
      era: "prodigy",
      headline: "The Youngest Starter in History",
      highlight: "Australia debut at 17 years, 166 days",
      summary:
        "Arriving straight from European F3, Verstappen rewrote the entry age record in Melbourne and immediately drew global attention with fearless late-braking overtakes and dual P4 finishes in Hungary and Austin."
    },
    {
      year: 2016,
      team: "Toro Rosso / Red Bull Racing",
      chassis: "STR11 · RB12",
      number: "33",
      position: 5,
      positionLabel: "P5",
      isTitle: false,
      wins: 1,
      poles: 0,
      podiums: 7,
      points: 204,
      era: "prodigy",
      headline: "Instant Victory in Barcelona",
      highlight: "Youngest ever GP winner · 18y 228d",
      summary:
        "Promoted to Red Bull Racing ahead of round five, he held off Kimi Räikkönen on debut for the senior squad in Spain to become Formula 1's youngest race winner — then delivered an unforgettable wet-weather masterclass at Interlagos."
    },
    {
      year: 2017,
      team: "Red Bull Racing",
      chassis: "RB13",
      number: "33",
      position: 6,
      positionLabel: "P6",
      isTitle: false,
      wins: 2,
      poles: 0,
      podiums: 4,
      points: 168,
      era: "prodigy",
      headline: "Tempered by Reliability, Proven by Speed",
      highlight: "Dominant wins in Malaysia & Mexico",
      summary:
        "Despite enduring heavy mechanical attrition during the opening half of the campaign, Verstappen answered with commanding late-season triumphs in Sepang and high-altitude Mexico City."
    },
    {
      year: 2018,
      team: "Red Bull Racing",
      chassis: "RB14",
      number: "33",
      position: 4,
      positionLabel: "P4",
      isTitle: false,
      wins: 2,
      poles: 0,
      podiums: 11,
      points: 249,
      era: "prodigy",
      headline: "Relentless Consistency Emerges",
      highlight: "First Red Bull Ring triumph + 11 podiums",
      summary:
        "After an intense spring, a transformative mid-season turnaround yielded eleven podiums across the year, including a landmark home victory for the team in Austria and a repeat demolition in Mexico."
    },
    {
      year: 2019,
      team: "Red Bull Racing Honda",
      chassis: "RB15",
      number: "33",
      position: 3,
      positionLabel: "P3",
      isTitle: false,
      wins: 3,
      poles: 2,
      podiums: 9,
      points: 278,
      era: "prodigy",
      headline: "Honda Era Ignites",
      highlight: "Maiden pole (Hungary) · Top-3 overall",
      summary:
        "Paired with Honda power for the first time, Verstappen claimed his maiden pole position in Budapest and captured three electric victories across Austria, a chaotic rain-soaked Hockenheim, and Brazil."
    },
    {
      year: 2020,
      team: "Red Bull Racing Honda",
      chassis: "RB16",
      number: "33",
      position: 3,
      positionLabel: "P3",
      isTitle: false,
      wins: 2,
      poles: 1,
      podiums: 11,
      points: 214,
      era: "prodigy",
      headline: "The Lone Challenger",
      highlight: "70th Anniversary GP & Abu Dhabi finale",
      summary:
        "In a compressed global calendar dominated by a single benchmark car, Verstappen extracted every tenth — conquering Silverstone's 70th Anniversary GP on tyre strategy and closing the season from pole in Abu Dhabi."
    },
    {
      year: 2021,
      team: "Red Bull Racing Honda",
      chassis: "RB16B",
      number: "33",
      position: 1,
      positionLabel: "P1 · WDC",
      isTitle: true,
      wins: 10,
      poles: 10,
      podiums: 18,
      points: 395.5,
      era: "dynasty",
      headline: "First World Championship",
      highlight: "10 wins · 10 poles · 18 podiums",
      summary:
        "A generational season-long duel decided on the final lap in Abu Dhabi. Delivering 10 victories, 10 poles, and 18 podiums, Verstappen secured the Netherlands' first Formula 1 World Drivers' Championship."
    },
    {
      year: 2022,
      team: "Oracle Red Bull Racing",
      chassis: "RB18",
      number: "01",
      position: 1,
      positionLabel: "P1 · WDC",
      isTitle: true,
      wins: 15,
      poles: 7,
      podiums: 17,
      points: 454,
      era: "dynasty",
      headline: "Conquering New Regulations",
      highlight: "Then-record 15 wins · Clinched in Japan",
      summary:
        "Adopting the #1 plate and ground-effect aerodynamics, he turned an early deficit into a ruthless campaign — charging from P14 to win at Spa and locking down his second title in torrential Suzuka conditions."
    },
    {
      year: 2023,
      team: "Oracle Red Bull Racing",
      chassis: "RB19",
      number: "01",
      position: 1,
      positionLabel: "P1 · WDC",
      isTitle: true,
      wins: 19,
      poles: 12,
      podiums: 21,
      points: 575,
      era: "dynasty",
      headline: "Statistical Perfection",
      highlight: "19 wins (86.4%) · 10 consecutive victories",
      summary:
        "The single most dominant campaign in Formula 1 history: 19 wins from 22 starts, 10 consecutive victories from Miami through Monza, 21 podiums, over 1,000 laps led, and 575 points en route to a third crown."
    },
    {
      year: 2024,
      team: "Oracle Red Bull Racing",
      chassis: "RB20",
      number: "01",
      position: 1,
      positionLabel: "P1 · WDC",
      isTitle: true,
      wins: 9,
      poles: 8,
      podiums: 14,
      points: 437,
      era: "dynasty",
      headline: "Defending Under Fire — Four Straight",
      highlight: "P17 to P1 in São Paulo rain · 4th Title",
      summary:
        "When rival pace converged sharply mid-season, Verstappen answered with championship composure — capped by a defining wet-weather drive from 17th to 1st at Interlagos before sealing his fourth straight crown in Las Vegas."
    },
    {
      year: 2025,
      team: "Oracle Red Bull Racing",
      chassis: "RB21",
      number: "01",
      position: 2,
      positionLabel: "P2",
      isTitle: false,
      wins: 8,
      poles: 8,
      podiums: 15,
      points: 421,
      era: "new-era",
      headline: "Two Points From Five",
      highlight: "8 wins · 8 poles · Furious late-season surge",
      summary:
        "In the tightest title race since 2021, Verstappen fought deep into the Abu Dhabi finale with eight victories and eight poles, coming up just two points short of a historic fifth consecutive World Championship."
    },
    {
      year: 2026,
      team: "Oracle Red Bull Racing (Ford)",
      chassis: "RB22",
      number: "03",
      position: 2,
      positionLabel: "P2",
      isTitle: false,
      wins: 5,
      poles: 3,
      podiums: 14,
      points: 341,
      era: "new-era",
      headline: "The Red Bull Ford Chapter & #03",
      highlight: "5 GP wins · P21 to P2 at Interlagos · Runner-up",
      summary:
        "Switching to car number 3 for Formula 1's sweeping 2026 regulation reset and Red Bull Ford powerplants, Verstappen stormed back late in the year — victorious in Bahrain, Singapore, Mexico City, Las Vegas, and Abu Dhabi to claim runner-up."
    }
  ];

  const CIRCUITS = [
    {
      id: "abu-dhabi",
      name: "Yas Marina Circuit",
      shortName: "Abu Dhabi",
      country: "United Arab Emirates",
      code: "YAS",
      wins: 6,
      winYears: "2020 · 2021 · 2022 · 2023 · 2025 · 2026",
      lengthKm: "5.281",
      corners: 16,
      peakSpeed: "336",
      coords: "24.4672° N · 54.6031° E",
      note: "Twilight stronghold and site of the dramatic 2021 championship decider — Verstappen has conquered the season finale six times, closing both 2025 and 2026 on the top step.",
      sectorSplits: ["17.12s", "36.94s", "30.48s"],
      // Stylized recognizable vector outline of Yas Marina (0..600 x 0..380)
      path: "M 135 288 L 328 288 C 350 288 358 272 355 258 L 340 198 C 336 184 352 175 370 176 L 468 182 C 495 184 510 166 510 140 C 510 112 492 98 468 98 L 418 98 C 402 98 394 114 388 128 C 382 142 365 148 348 142 L 222 96 C 188 84 156 96 144 128 L 122 184 C 118 196 104 202 94 196 C 80 188 76 202 82 222 L 106 274 C 112 286 122 288 135 288 Z",
      startFraction: 0.04,
      telemetrySeed: 1.15
    },
    {
      id: "mexico",
      name: "Hermanos Rodríguez",
      shortName: "Mexico City",
      country: "Mexico",
      code: "MEX",
      wins: 6,
      winYears: "2017 · 2018 · 2021 · 2022 · 2023 · 2026",
      lengthKm: "4.304",
      corners: 17,
      peakSpeed: "352",
      coords: "19.4042° N · 99.0907° W",
      note: "At 2,285 m above sea level, thin air punishes cooling and aero balance alike. Few venues showcase Verstappen's car control better — six wins across nine editions.",
      sectorSplits: ["26.82s", "29.10s", "19.74s"],
      path: "M 110 278 L 372 278 C 392 278 400 264 396 250 C 392 238 404 226 420 226 L 478 226 C 498 226 512 212 512 192 C 512 174 498 162 478 162 L 452 162 C 440 162 436 148 446 138 L 468 118 C 482 104 470 86 448 86 L 386 86 C 366 86 352 98 342 114 C 330 132 314 140 294 134 L 228 114 C 210 108 194 118 186 136 C 178 154 162 158 148 150 L 122 136 C 102 126 84 140 84 162 L 84 252 C 84 268 94 278 110 278 Z",
      startFraction: 0.14,
      telemetrySeed: 2.35
    },
    {
      id: "red-bull-ring",
      name: "Red Bull Ring",
      shortName: "Spielberg",
      country: "Austria",
      code: "RBR",
      wins: 5,
      winYears: "2018 · 2019 · 2021 (×2) · 2023",
      lengthKm: "4.318",
      corners: 10,
      peakSpeed: "329",
      coords: "47.2197° N · 14.7647° E",
      note: "Home ground in the Styrian mountains. Only ten corners, brutal elevation drops, and zero margin for error — the shortest lap time on the calendar and site of five Verstappen triumphs.",
      sectorSplits: ["16.24s", "28.91s", "19.22s"],
      path: "M 134 268 L 368 268 C 392 268 400 250 388 232 L 320 124 C 308 106 322 86 344 92 L 486 130 C 508 136 518 160 506 180 L 478 228 C 466 248 442 252 426 238 L 386 202 C 370 188 350 198 338 214 L 308 250 C 296 264 276 268 258 268 L 134 268 C 102 268 92 240 106 214 L 154 128 C 166 106 192 98 216 112 L 266 140 C 282 150 284 166 270 176 L 204 220 C 186 232 162 232 142 222 C 122 212 108 230 114 252 C 118 264 124 268 134 268 Z",
      startFraction: 0.08,
      telemetrySeed: 3.1
    },
    {
      id: "suzuka",
      name: "Suzuka Circuit",
      shortName: "Suzuka",
      country: "Japan",
      code: "SUZ",
      wins: 4,
      winYears: "2022 · 2023 · 2024 · 2025",
      lengthKm: "5.807",
      corners: 18,
      peakSpeed: "324",
      coords: "34.8431° N · 136.5419° E",
      note: "The drivers' benchmark figure-eight. High-speed Esses, Degner, Spoon, and 130R reward total commitment — four consecutive victories from 2022 to 2025 cement Suzuka as Verstappen's signature canvas.",
      sectorSplits: ["30.51s", "39.42s", "17.46s"],
      path: "M 138 286 L 284 262 C 304 258 314 240 302 224 L 274 188 C 260 170 238 176 226 158 C 214 140 192 144 182 126 C 170 104 190 88 212 96 L 262 114 C 282 122 300 108 316 98 C 336 86 356 102 362 124 L 388 218 C 394 238 414 246 432 234 L 468 210 C 492 194 510 162 496 132 C 482 104 446 98 424 118 L 352 184 L 296 228 C 268 248 228 246 196 238 L 128 222 C 98 214 84 244 98 268 C 106 282 122 288 138 286 Z",
      startFraction: 0.02,
      telemetrySeed: 4.05
    },
    {
      id: "zandvoort",
      name: "Circuit Zandvoort",
      shortName: "Zandvoort",
      country: "Netherlands",
      code: "ZAN",
      wins: 3,
      winYears: "2021 · 2022 · 2023",
      lengthKm: "4.259",
      corners: 14,
      peakSpeed: "319",
      coords: "52.3888° N · 4.5409° E",
      note: "Carved into the North Sea dunes with steep 18° banked corners and a wall of orange grandstands. Three straight poles and victories to ignite the modern Dutch Grand Prix era.",
      sectorSplits: ["24.08s", "25.44s", "21.33s"],
      path: "M 134 256 L 348 256 C 378 256 394 232 384 206 C 376 184 398 168 418 176 L 466 196 C 492 206 516 184 508 156 C 500 128 474 118 448 128 L 386 150 C 364 158 340 144 334 120 C 328 96 300 84 276 96 L 204 134 C 184 144 166 132 152 118 C 134 100 104 112 96 138 L 86 172 C 80 194 94 214 114 218 C 128 222 126 238 112 246 C 102 252 116 256 134 256 Z",
      startFraction: 0.06,
      telemetrySeed: 5.2
    },
    {
      id: "interlagos",
      name: "Interlagos",
      shortName: "São Paulo",
      country: "Brazil",
      code: "INT",
      wins: 3,
      winYears: "2019 · 2023 · 2024",
      lengthKm: "4.309",
      corners: 15,
      peakSpeed: "338",
      coords: "23.7036° S · 46.6997° W",
      note: "Home to Verstappen's most mythic wet-weather charges — 2016's late-race surge, 2024's immortal P17-to-P1 victory, and 2026's relentless climb from P21 to P2.",
      sectorSplits: ["18.42s", "35.61s", "16.59s"],
      path: "M 134 118 L 284 96 C 318 92 346 112 362 142 L 424 256 C 438 282 468 292 492 276 C 514 260 510 226 486 212 L 422 178 C 400 166 376 176 364 196 L 344 230 C 330 254 302 258 282 242 L 246 212 C 228 198 206 208 192 226 L 166 260 C 148 282 114 276 102 250 C 90 224 102 192 128 178 L 154 164 C 166 158 162 142 148 136 L 124 128 C 114 124 118 120 134 118 Z",
      startFraction: 0.25,
      telemetrySeed: 6.4
    },
    {
      id: "spa",
      name: "Spa-Francorchamps",
      shortName: "Spa",
      country: "Belgium",
      code: "SPA",
      wins: 3,
      winYears: "2021 · 2022 · 2023",
      lengthKm: "7.004",
      corners: 19,
      peakSpeed: "341",
      coords: "50.4372° N · 5.9714° E",
      note: "Seven kilometers of Ardennes forest, Eau Rouge–Raidillon, and unpredictable weather. Site of his blistering 2022 charge from P14 to victory by nearly eighteen seconds.",
      sectorSplits: ["30.18s", "44.92s", "28.34s"],
      path: "M 104 264 L 182 212 C 194 204 206 186 218 170 L 294 96 C 314 78 346 86 366 104 L 468 148 C 494 160 516 144 510 120 C 504 96 474 88 456 108 L 418 150 C 400 170 408 198 430 208 L 464 222 C 482 230 476 254 456 258 L 368 274 C 338 280 306 266 286 244 L 260 218 C 244 202 224 208 214 228 L 194 266 C 182 288 154 294 134 282 L 106 276 C 92 272 92 270 104 264 Z",
      startFraction: 0.03,
      telemetrySeed: 7.05
    }
  ];

  const RECORD_DOSSIERS = [
    {
      id: "night-sparks",
      title: "Ten Consecutive Victories",
      kicker: "RECORD · 2023",
      stat: "10",
      unit: "IN A ROW",
      image: "assets/images/night-race.jpg",
      span: "wide",
      meta: "Miami GP → Italian GP · RB19",
      story:
        "From May through September 2023, Verstappen shattered Sebastian Vettel's decade-old streak of nine consecutive Grand Prix victories, winning ten straight across street circuits, high-speed sweeping venues, and mixed-weather chaos without a single mechanical or strategic lapse."
    },
    {
      id: "wet-masterclass",
      title: "Interlagos Rain Mastery",
      kicker: "SIGNATURE DRIVE · 2024",
      stat: "P17→P1",
      unit: "SÃO PAULO",
      image: "assets/images/wet-race.jpg",
      span: "tall",
      meta: "3 Nov 2024 · RB20 · 17 Fastest Laps",
      story:
        "Qualifying 17th in treacherous downpours, Verstappen carved through the field in a single devastating stint, seized the lead on a red-flag restart, and reeled off seventeen fastest laps to win by nearly twenty seconds — functionally sealing his fourth World Championship."
    },
    {
      id: "cockpit-precision",
      title: "86.4% Single-Season Win Rate",
      kicker: "ALL-TIME BENCHMARK · 2023",
      stat: "19 / 22",
      unit: "VICTORIES",
      image: null,
      visualType: "rpm-telemetry",
      span: "standard",
      meta: "575 Points · 21 Podiums · 1,003 Laps Led",
      story:
        "Every shift light, brake migration tweak, and differential click executed at 330 km/h added up to the most statistically untouchable season Formula 1 has ever recorded — breaking Alberto Ascari's 71-year win percentage mark."
    },
    {
      id: "tunnel-legacy",
      title: "Youngest Ever to Stand on Top",
      kicker: "GENESIS · 2016",
      stat: "18y 228d",
      unit: "SPAIN 2016",
      image: "assets/images/tunnel-walk.jpg",
      span: "standard",
      meta: "Circuit de Barcelona-Catalunya · RB12",
      story:
        "Just four days after stepping into Red Bull Racing for the first time, an eighteen-year-old Verstappen managed dying tyres over 32 pressure-soaked laps to defeat a World Champion in Kimi Räikkönen and reshape the timeline of modern motorsport."
    }
  ];

  const ARCHIVE_EDITIONS = [
    {
      id: "signature-03",
      label: "Signature 03",
      year: "2026",
      number: "03",
      chassis: "RB22 · Ford",
      accent: "#E80D24",
      accentSecondary: "#F5C518",
      glow: "rgba(232, 13, 36, 0.32)",
      hueRotate: "0deg",
      title: "The New Era Number",
      description:
        "Entering the sweeping 2026 chassis and Red Bull Ford power-unit reset, Verstappen transitioned from #01 to #03 — pairing midnight carbon matte finishes with razor-crimson aerodynamics and ruthless late-season speed."
    },
    {
      id: "champion-01",
      label: "Championship Gold",
      year: "2022–2025",
      number: "01",
      chassis: "RB18 — RB21",
      accent: "#F5C518",
      accentSecondary: "#E80D24",
      glow: "rgba(245, 197, 24, 0.28)",
      hueRotate: "22deg",
      title: "Four Years Carrying the #1",
      description:
        "Across four successive seasons wearing the reigning champion's single digit, Verstappen collected 52 Grand Prix victories and established the RB19 as the winningest single-season machine in Grand Prix history."
    },
    {
      id: "orange-army",
      label: "Orange Army Home",
      year: "ZANDVOORT",
      number: "33",
      chassis: "Dutch GP Spec",
      accent: "#FF6B1A",
      accentSecondary: "#FFFFFF",
      glow: "rgba(255, 107, 26, 0.34)",
      hueRotate: "14deg",
      title: "Dunes Turned Electric Orange",
      description:
        "Honoring the relentless travelling Dutch support across Europe and the sea of smoke flares ringing Zandvoort's banked final corner — where Verstappen swept three straight home victories from pole position."
    },
    {
      id: "night-carbon",
      label: "Night Spec Carbon",
      year: "NIGHT GP",
      number: "03",
      chassis: "Yas · Singapore · Vegas",
      accent: "#3B82F6",
      accentSecondary: "#E80D24",
      glow: "rgba(59, 130, 246, 0.30)",
      hueRotate: "-35deg",
      title: "Floodlight Precision",
      description:
        "Exposed weave matte carbon, high-contrast visor reflections, and glowing titanium plank sparks under stadium lights — culminating in six career twilight wins in Abu Dhabi and victories across Singapore and Las Vegas."
    }
  ];

  const ECOSYSTEM = [
    { name: "ORACLE RED BULL RACING", role: "FORMULA 1 TEAM · 2016–PRESENT" },
    { name: "RED BULL FORD", role: "POWERTRAIN PARTNER · 2026 ERA" },
    { name: "TEAM REDLINE", role: "SIM RACING COLLECTIVE" },
    { name: "VERSTAPPEN.COM RACING", role: "GT & DEVELOPMENT PROGRAM" }
  ];

  global.MVPortfolio = global.MVPortfolio || {};
  global.MVPortfolio.data = {
    DRIVER_PROFILE,
    SEASONS,
    CIRCUITS,
    RECORD_DOSSIERS,
    ARCHIVE_EDITIONS,
    ECOSYSTEM
  };
})(window);
