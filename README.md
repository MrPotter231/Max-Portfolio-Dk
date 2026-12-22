# Max Verstappen Portfolio (2026 Concept)

Modular folder version extracted from `Max-Verstappen-Portfolio 01.html`.

## Folder Structure

```text
Max-Verstappen-Portfolio-01/
├── index.html                   # Semantic HTML document & section markup
├── README.md                    # Project structure & usage notes
├── assets/
│   └── images/
│       ├── hero-max.jpg         # Hero pit-lane rain portrait (1308×736)
│       ├── helmet-profile.jpg   # Studio helmet portrait (864×1152)
│       ├── night-race.jpg       # Night GP spark plume showcase (1344×756)
│       ├── wet-race.jpg         # Interlagos wet-weather showcase (1152×864)
│       ├── tunnel-walk.jpg      # Barcelona 2016 genesis tunnel shot (1344×756)
│       └── archive-car.jpg      # Identity & livery archive studio car (1344×756)
├── css/
│   ├── styles.css               # Design tokens, layout, sections & modals
│   └── live-scenes.css          # Real-time optical VFX & 3D helmet studio styles
└── js/
    ├── data.js                  # Verified career stats, seasons, circuits & archive data
    ├── live-scenes.js           # 60fps Canvas/SVG optical VFX & helmet hotspot engine
    └── main.js                  # Preloader, charts, circuit telemetry, modals & UI boot
```

## Viewing Locally

- **Direct file:** Open `index.html` directly in any modern browser (uses classic deferred scripts so it works over `file://` without CORS errors).
- **Local HTTP server (optional):** Run `python -m http.server 8000` inside `Max-Verstappen-Portfolio-01/` and visit `http://localhost:8000/`.
