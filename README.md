# ApexLab — The Ultimate Interactive F1 Fan Experience
> **Design. Learn. Predict. Race.**  
> A premium, frontend-only Formula 1 fan platform built with React, Vite, Three.js WebGL 3D rendering, and local persistence.

---

## 🏎️ Overview & Highlights

ApexLab combines an interactive automotive design studio, a complete Formula 1 circuit learning simulator, driver telemetry profiles, and a championship prediction challenge into an immersive motorsport broadcast experience.

### Key Highlights
1. **Opening Cinematic Experience (3D Web Entry)**:
   - **Scene 1: Dark Motorsport Atmosphere**: Atmospheric red and blue ambient spotlights, telemetry grid, and initial power unit initialization.
   - **Scene 2: Red Bull-inspired F1 Car Entry**: High-speed entrance from off-screen right with wheel rotation physics, motion blur, and smooth deceleration to screen center.
   - **Scene 3: Driver Helmet Removal**: Articulated 3D driver standing beside cockpit removes full-face helmet with visor snap sound, revealing driver face.
   - **Scene 4: Transition to Paddock**: 5-light starting gantry countdown wipe transitioning smoothly into the interactive dashboard.
   - **Controls**: "Skip Intro" button, "Replay Intro" anytime in Settings, localStorage memory, and reduced-motion accessibility fallback.

2. **Car Studio (Interactive 3D F1 Car Customizer)**:
   - Real-time 3D Formula 1 ground-effect car rendered via Three.js.
   - Full 360° orbit rotation, multi-angle camera presets (3/4 Iso, Front, Side, Rear, Top), and smooth camera transitions.
   - 17 customizable components including Monocoque body, front and rear wings, nose cone, sidepods, engine cover, venturi floor diffuser, wheel rims, brake calipers, halo, and racing stripes.
   - 12 fan-made livery presets (Red Bull-inspired, Ferrari-inspired, Mercedes-inspired, McLaren-inspired, Aston Martin-inspired, Williams-inspired, Alpine-inspired, Haas-inspired, Audi-inspired, Racing Bulls-inspired, Cadillac-inspired, and Custom Concept).
   - Real-time educational aerodynamic model calculating Downforce (kgf @ 250 km/h), Drag (Cd), Cooling Efficiency, High-Speed Stability, and Cornering Balance.
   - Save to Garage, Undo/Redo history, Duplicate, Export PNG screenshot, and JSON configuration export/import.

3. **DriverZone (All 22 Drivers on the 2026 Grid)**:
   - Full 2026 roster across 11 teams: McLaren (Norris, Piastri), Mercedes (Russell, Antonelli), Ferrari (Leclerc, Hamilton), Red Bull Racing (Verstappen, Hadjar), Williams (Albon, Sainz), Aston Martin (Alonso, Stroll), Alpine (Gasly, Colapinto), Haas (Ocon, Bearman), Racing Bulls (Lawson, Lindblad), Audi (Hülkenberg, Bortoleto), and Cadillac (Pérez, Bottas).
   - Search by name, team, or racing number.
   - Driver Faceoff mode: side-by-side verified comparison (championships, race wins, podiums, pole positions, career starts).
   - "Design a car for this driver" instant bridge to Car Studio.

4. **Helmet Lab (3D Custom Helmet Designer)**:
   - 3D rotatable FIA 8860-spec racing helmet.
   - Custom shell colors, accent stripes (dual, chevron, apex), aerodynamic visor tints (iridescent gold, ruby red, ice blue, deep smoke), racing number, and initials.
   - Save custom helmet designs to personal garage.

5. **TrackMind (2026 Circuit Explorer & Learning Quizzes)**:
   - All 24 circuits from the 2026 season calendar with original SVG layout drawings, telemetry stats, turn breakdowns, and DRS zones.
   - Interactive Circuit Learning Mode with track quizzes, scores, and unlockable badges.
   - Circuit-inspired liveries that launch Car Studio preconfigured with circuit themes (Monaco Sovereign Gold, Monza Velocity, Spa Titanium Ghost, Silverstone Royal Heritage, etc.).

6. **GridPredict (Grand Prix Winner Challenge)**:
   - Official prediction system for upcoming 2026 rounds (P1 Winner, P2 Runner-Up, P3, Pole Sitter, and Fastest Lap).
   - Duplicate prevention logic ensuring unique podium drivers.
   - Strict scoring engine: 25 pts (P1), 15 pts (P2), 10 pts (P3), 5 pts (misplaced podium driver without double-awarding), 10 pts (Pole), 10 pts (Fastest Lap).
   - Displays "Awaiting official results" for future races without inventing provisional numbers.

7. **My Garage & Personal Storage**:
   - Manage saved cars and helmets (edit, duplicate, delete with confirmation modal).
   - Bookmarked favourite drivers and favourite circuits.
   - Prediction history, earned achievements, and learning progress.
   - User Data JSON backup export and import.

8. **Web Audio Synthesizer**:
   - Built-in Web Audio API synthesizer for V6 turbo-hybrid engine acceleration, gear shifts, visor snaps, and paddock chimes without external MP3 dependencies.

---

## 🚀 How to Run the Project in VS Code

1. Open the project folder in VS Code:
   ```bash
   cd c:\F1
   ```

2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:3000` (or the URL printed in the terminal).

4. Run unit tests for the scoring engine:
   ```bash
   npm test
   ```

5. Build for production (static hosting ready):
   ```bash
   npm run build
   ```
   The production-ready static files are generated in the `dist/` directory.

---

## 🌐 Which Features Work Entirely Offline

**100% of the application works offline.**  
ApexLab is architected as a pure frontend single-page application with zero reliance on remote backend servers:
- **3D Graphics**: Procedurally generated Three.js WebGL geometry, materials, shaders, and textures.
- **Audio**: Synthesized in real-time via the browser's native Web Audio API oscillators.
- **Data Persistence**: Managed locally in the user's browser using versioned `localStorage`.
- **Static Hosting**: Deployable directly to GitHub Pages, AWS Amplify, Vercel, or Netlify without Node.js backend servers, Express APIs, or custom databases.

---

## 📂 Bundled Datasets

All datasets are decoupled into dedicated maintainable files in `src/data/`:
- `src/data/teams.js`: All 11 Formula 1 teams (including Audi and Cadillac), colors, headquarters, power units, and statistics.
- `src/data/drivers.js`: Complete 22-driver grid for the 2026 season with verified bios, career wins, poles, podiums, and championship records.
- `src/data/circuits.js`: 24 Grand Prix tracks with verified lengths, turns, lap records, characteristics, and custom SVG track drawings.
- `src/data/raceCalendar.js`: 2026 season rounds, statuses (`completed`, `open`, `upcoming`), and deadlines.
- `src/data/raceResults.js`: Verified official race results for completed rounds.
- `src/data/designPresets.js`: 12 fan-made aerodynamic car design presets.
- `src/data/achievements.js`: Unlockable achievement badges with criteria and XP awards.

---

## 🛠️ How to Update Race Data

To update race results or adjust the race calendar as the season unfolds:

1. **Update Race Calendar Status**:
   In [`src/data/raceCalendar.js`](src/data/raceCalendar.js), change a round's status from `'open'` to `'completed'`:
   ```javascript
   {
     round: 3,
     id: 'round-3-melbourne',
     status: 'completed',
     hasVerifiedResults: true
   }
   ```

2. **Add Verified Race Results**:
   In [`src/data/raceResults.js`](src/data/raceResults.js), add the official FIA classification:
   ```javascript
   'round-3-melbourne': {
     round: 3,
     raceName: 'Australian Grand Prix 2026',
     winnerId: 'norris',
     secondId: 'leclerc',
     thirdId: 'piastri',
     poleSitterId: 'norris',
     fastestLapId: 'piastri',
     verifiedDate: '2026-03-22',
     officialNotes: 'Official FIA classification following 58 laps at Albert Park.'
   }
   ```
   The GridPredict scoring engine will immediately evaluate all user predictions against these results upon browser reload!

---

## ⚠️ Notes & Disclaimers

- **Educational Aerodynamics Model**: The aerodynamic downforce and drag numbers in Car Studio are illustrative estimates for educational gameplay and do not represent computational fluid dynamics (CFD) wind-tunnel software.
- **Fan Project**: ApexLab is an independent fan experience and is not affiliated with Formula 1, the FIA, Red Bull Racing, or any official racing team.
