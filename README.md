# F1 ApexLab — The Interactive F1 Fan Experience (2026 Edition)

> **Design. Learn. Predict. Race.**  
> A frontend-only Formula 1 engineering and fan showcase built with **React**, **Vite**, **Three.js WebGL**, custom glassmorphism CSS, and offline-capable browser `localStorage`.

---

## Overview

**F1 ApexLab** combines an interactive 3D Formula 1 Car Studio powered by a real **Mercedes F1 W14 GLB** model (with an experimental procedural car fallback), a 22-driver telemetry database, an interactive 24-circuit explorer, and a Grand Prix prediction engine — running 100% client-side with no backend server required.

---

## Main Features

1. **Cinematic 3D Opening Experience (`Intro.jsx`)**
   - Dramatic dark studio turntable reveal of the **Mercedes F1 W14** with gradual key lighting, racing red/cyan edge rims, and smooth orbital camera choreography.
   - Instant **`ENTER APEXLAB`** & **`SKIP`** controls, optional **"Skip intro on future visits"** persistence, and full `prefers-reduced-motion` accessibility support.

2. **3D Car Studio (`CarStudio.jsx`, `CarViewer.jsx`)**
   - **Default Model:** Realistic **Mercedes F1 W14 GLB** (`232,202` triangles, clearcoat automotive paint shaders, micro-weave exposed carbon texture, `RoomEnvironment` PBR reflections, and independent 4-wheel spin simulation).
   - **Fallback Switcher:** Switch anytime to the **Procedural F1** chassis (`createF1Car`) with real-time wing angle (`low`/`medium`/`high`) and sidepod morphing, plus automatic fallback if the GLB fails to load.
   - **Livery & Material Customization:** Monocoque body, sidepods (isolated from front suspension), front wing, rear wing, halo, wheel rims/aero covers, tire rubber tint, 4 paint finishes (`matte`, `gloss`, `metallic`, `carbon`), 12 team-inspired presets, optional W14 decal hide/show toggle, Undo/Redo history, PNG capture, and JSON export/import.
   - **Interactive Aerodynamics Model:** Educational estimation of Downforce (`kgf`), Drag (`Cd`), Cooling Efficiency (`%`), and High-Speed Stability.

3. **DriverZone (`Drivers.jsx`)**
   - All **22 drivers** across **11 teams** on the 2026 grid (`McLaren`, `Mercedes`, `Ferrari`, `Red Bull`, `Williams`, `Aston Martin`, `Alpine`, `Haas`, `Racing Bulls`, `Audi`, `Cadillac`).
   - Instant search, team filter, Telemetry Profile modals, Head-to-Head statistical comparison with visual bars, and *"Design Car for this Driver"* studio bridge.

4. **TrackMind (`TrackMind.jsx`)**
   - All **24 circuits** on the 2026 calendar with vector track maps, braking/turn telemetry guides, DRS counts, lap records, mastery filters, interactive circuit quizzes, and circuit-themed livery triggers.

5. **GridPredict LIVE (`Challenges.jsx`)**
   - Predict P1 Winner, P2, P3, Pole Sitter, and Fastest Lap per Grand Prix round with duplicate-driver validation and strict point scoring (`25 / 15 / 10 / 5 / 10 / 10`).
   - Displays *"Awaiting Official Results"* honestly for upcoming rounds without fabricating outcomes.

6. **My Garage & Achievements (`MyGarage.jsx`)**
   - Color-tinted SVG car cards for saved builds (`W14 GLB` & `Procedural`), bookmarked drivers & circuits, scored prediction history, **8 unlockable badges** with XP progress bar, and full JSON user-data backup/restore.

7. **Settings & Synthesized Web Audio (`Settings.jsx`, `audio.js`)**
   - Profile preferences, cinematic replay/skip toggles, reduced-motion mode, and Web Audio API synthesizer for engine revs, gear shifts, UI clicks, and paddock chimes.

---

## Technology Stack

- **Frontend Framework:** React `18.3` + Vite `6`
- **3D Rendering:** Three.js `0.170` (`GLTFLoader`, `DRACOLoader`, `OrbitControls`, `RoomEnvironment`)
- **UI & Styling:** Custom CSS Design Tokens (`tokens.css`, `index.css`) with lightweight glassmorphism & `lucide-react` icons
- **Feedback & Audio:** `canvas-confetti` + native Web Audio API
- **Persistence & Testing:** Browser `localStorage` (`apexlab_v1_*`) + Node unit tests (`test/predictionScoring.test.js`)

---

## Project Folder Structure

```text
F1/
├── public/
│   ├── draco/                  # Local Three.js Draco WASM decoders
│   └── models/
│       └── car/
│           └── mercedes-w14.glb
├── src/
│   ├── components/
│   │   ├── ui/                 # Reusable Button, Card, FormControls, PageHeader, MotorsportVisuals
│   │   ├── CarViewer.jsx       # Three.js OrbitControls studio canvas + W14 / procedural switch
│   │   ├── CircuitCard.jsx
│   │   ├── DriverCard.jsx
│   │   ├── Modal.jsx
│   │   └── Navbar.jsx
│   ├── data/                   # 2026 drivers, teams, circuits, race calendar, results, presets, achievements
│   ├── pages/                  # Intro, Dashboard, CarStudio, Drivers, TrackMind, Challenges, MyGarage, Settings
│   ├── services/               # achievementService, predictionService, storageService
│   ├── styles/                 # tokens.css & index.css
│   ├── utils/                  # mercedesW14GLB.js, f1Car3D.js, audio.js
│   ├── App.jsx
│   └── main.jsx
├── test/
│   └── predictionScoring.test.js
├── .gitignore
├── ASSETS_LICENSES.md
├── index.html
├── package.json
└── vite.config.js
```

---

## Installation & Running Locally

### Prerequisites
- Node.js `18+` and `npm`

### Setup & Commands

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd F1

# 2. Install dependencies
npm install

# 3. Start local development server (http://localhost:3000)
npm run dev

# 4. Run prediction scoring unit tests
npm test

# 5. Build production bundle (outputs to dist/)
npm run build

# 6. Preview production build locally
npm run preview
```

---

## Screenshots

> Add your final showcase captures here before publishing to GitHub:

- `![F1 ApexLab Cinematic Intro](./docs/screenshots/intro-w14.png)` *(Placeholder — Mercedes W14 3D opening showcase)*
- `![3D Car Studio - Mercedes W14](./docs/screenshots/car-studio.png)` *(Placeholder — Car Studio livery customization & studio view)*
- `![Dashboard & Telemetry](./docs/screenshots/dashboard.png)` *(Placeholder — 2026 Paddock Dashboard)*
- `![Drivers & TrackMind](./docs/screenshots/drivers-trackmind.png)` *(Placeholder — DriverZone & TrackMind circuit explorer)*
- `![GridPredict & My Garage](./docs/screenshots/gridpredict-garage.png)` *(Placeholder — Race predictions & saved garage builds)*

---

## Credits & Third-Party Asset Attribution

- **3D Car Model:** *"Mercedes F1 W14 [FREE!!]"* (`https://sketchfab.com/3d-models/mercedes-f1-w14-free-26fda66f3e8a48d5a636056f8a64e299`) by **`3dblender_1`** (`https://sketchfab.com/3dblender_1`), licensed under **Creative Commons Attribution 4.0 (`CC BY 4.0`)** (`http://creativecommons.org/licenses/by/4.0/`). Modified/prepared (`mercedes-w14.glb`) to isolate sidepod paint from front suspension and tag sponsor decal nodes for ApexLab customization. See [ASSETS_LICENSES.md](ASSETS_LICENSES.md) for complete details.
- **3D Compression Decoders:** Google Draco GLTF decoders bundled via `three@0.170.0` (Apache-2.0).

---

## Disclaimer

ApexLab is an independent educational/fan project and is not affiliated with Formula 1, the FIA, Mercedes-AMG Petronas Formula One Team, or any official racing teams or sponsors.
