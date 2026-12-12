# F1 ApexLab — 3D Assets & Licensing Registry (Phase 2 Draft)

> **Status:** Phase 3B Active — **Mercedes F1 W14 integrated into Car Studio.**  
> Scope focused exclusively on **3D Car Studio** models (the standalone Helmet Lab feature was removed prior to Phase 3). All integrated third-party model attributions are recorded below.

---

## Licensing & Legal Summary Rules

1. **Zero Unauthorized / Paid Assets:** No paid models have been purchased and no pirated or unauthorized game-rip assets will be integrated.
2. **Public Deployment Distinction:**
   - **CC0 / Free Standard / CGTrader Royalty-Free (Free):** Permits personal and public/commercial web deployment subject to platform license terms (and third-party brand/trademark considerations if depicting real teams).
   - **CC BY 4.0 (CC Attribution):** Permits personal and commercial/public deployment worldwide **provided prominent attribution** is displayed (title, creator, source URL, license link, and indication of modifications made in Blender/Three.js).
   - **CC BY-NC 4.0:** Personal/educational/non-commercial use only — not eligible for commercial monetization.
   - **CC BY-NC-ND 4.0:** Personal/non-commercial AND **NoDerivs** — incompatible with modifying geometry/liveries/recoloring in a customizable studio app.
3. **Real-World Motorsport Brand Caution:** Several free community models carry real F1 team names, sponsor decals, or driver numbers (e.g., Red Bull, Ferrari, Mercedes, McLaren, Max Verstappen, Zhou Guanyu). Even where the 3D mesh/files are licensed under `CC BY 4.0`, team/sponsor trademarks remain owned by their respective rights holders. During Phase 3 Blender/texture prep, replacing real sponsor textures or applying ApexLab livery colors minimizes trademark exposure for public deployments.
4. **Undisclosed Specifications:** Any metric not exposed by the platform listing or Sketchfab API (such as exact sub-mesh count or internal node/material names) is explicitly marked `Undisclosed (inspect in Blender / Three.js after download)`.

---

## 1. Formula 1 Car Candidates (Shortlisted)

### Car Candidate 1 — Mercedes F1 W14 `[FREE!!]`
- **Status:** **Approved & Integrated** (`public/models/car/mercedes-w14.glb` — prepared from original archive `mercedes-f1-w14-free.zip`, `232,202` tris, `55` material slots with `Sidepods_Body_Paint` split from `Suspension_Front`, `4` unused `Empty` nodes pruned, `41` sponsor decal meshes tagged non-destructively)
- **Platform:** Sketchfab
- **Creator:** `3dblender_1` ([Profile](https://sketchfab.com/3dblender_1))
- **Model URL:** https://sketchfab.com/3d-models/mercedes-f1-w14-free-26fda66f3e8a48d5a636056f8a64e299
- **Preview Thumbnail:** https://media.sketchfab.com/models/26fda66f3e8a48d5a636056f8a64e299/thumbnails/10a74223190d405ebd775f5720c78ba6/d157551dbfc24327973e68dc28dea0da.jpeg
- **License:** Creative Commons Attribution (`CC BY 4.0`) — http://creativecommons.org/licenses/by/4.0/
- **Creator Attribution Note:** *"if used elsewhere credits must me given to creator [me]"*
- **Available Formats:** GLB (`8.81 MB`), glTF (`4.97 MB`)
- **Verified Specs:**
  - Triangles / Faces: `232,202`
  - Vertices: `126,506`
  - Materials: `54`
  - Textures: `14–17` (`1024px` max resolution in GLB archive)
  - PBR Workflow: `Undisclosed (pbrType: null in API)`
  - Animations: `0`
  - Separate Parts: Creator explicitly notes *"Wheel meshes are seperate"*; exact sub-mesh count and internal material names `Undisclosed (inspect after download)`.
- **Required Attribution (if selected):**
  > `"Mercedes F1 W14 [FREE!!]" (https://sketchfab.com/3d-models/mercedes-f1-w14-free-26fda66f3e8a48d5a636056f8a64e299) by 3dblender_1 (https://sketchfab.com/3dblender_1), licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modified/compressed for F1 ApexLab web showcase.`

---

### Car Candidate 2 — Red Bull Racing (Standard & Detached-Tyres Edition)
- **Status:** Shortlisted — Awaiting Selection (**Recommended: Best Lightweight Car**)
- **Platform:** Sketchfab
- **Creator:** `Jan Esch` ([Profile](https://sketchfab.com/Njan))
- **Model URL (Standard):** https://sketchfab.com/3d-models/red-bull-racing-c2703044775148ba8f1b5bbfbfcd7938
- **Detached-Tyres Variant UID:** `949c8dca6fbe4b76a4739dda69ecf0c0` (referenced by creator at https://skfb.ly/6ZRZo)
- **Preview Thumbnail:** https://media.sketchfab.com/models/c2703044775148ba8f1b5bbfbfcd7938/thumbnails/b6fa22eed10f4f378c533ddbb9ec261b/969b55f202884e8a8c4867ac49189ee8.jpeg
- **License:** Creative Commons Attribution (`CC BY 4.0`) — http://creativecommons.org/licenses/by/4.0/
- **Available Formats:** GLB (`16.41 MB` standard / `16.42 MB` detached variant), glTF (`15.66 MB`)
- **Verified Specs:**
  - Triangles / Faces: `44,212`
  - Vertices: `22,165`
  - Materials: `1` (single baked material atlas)
  - Textures: `4–5` (`4096px` max resolution — should be downscaled to `1024px–2048px` with WebP/KTX2 + Draco in Phase 3 to cut `16.41 MB` down to `< 3 MB`)
  - PBR Workflow: `metalness`
  - Animations: `0`
  - Separate Parts: Detached-tyres variant separates tyres for wheel rotation; single baked material limits independent part recoloring without UV/material splitting in Blender.
- **Required Attribution (if selected):**
  > `"Red Bull Racing" (https://sketchfab.com/3d-models/red-bull-racing-c2703044775148ba8f1b5bbfbfcd7938) by Jan Esch (https://sketchfab.com/Njan), licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/).`

---

### Car Candidate 3 — F1 Mercedes W13 Concept
- **Status:** Shortlisted — Awaiting Selection
- **Platform:** Sketchfab
- **Creator:** `Nick Broad` ([Profile](https://sketchfab.com/nickbroad))
- **Model URL:** https://sketchfab.com/3d-models/f1-mercedes-w13-concept-b9e85594aec847f78883343d67ee97fb
- **Preview Thumbnail:** https://media.sketchfab.com/models/b9e85594aec847f78883343d67ee97fb/thumbnails/6b2235117d4648119b7949c6d034c8cf/e94871cdbac24d48a1a73fe846607140.jpeg
- **License:** Creative Commons Attribution (`CC BY 4.0`) — http://creativecommons.org/licenses/by/4.0/
- **Available Formats:** GLB (`44.23 MB`), glTF (`41.78 MB`)
- **Verified Specs:**
  - Triangles / Faces: `99,581`
  - Vertices: `53,543`
  - Materials: `10`
  - Textures: `17–18` (`4096px` max resolution — primary driver of the `44.23 MB` archive size; requires texture compression/downscaling in Phase 3)
  - PBR Workflow: `metalness`
  - Animations: `0`
  - Separate Parts: `Undisclosed (inspect after download)`, though `10` materials offers good material separation for bodywork/wheels/wings.
- **Required Attribution (if selected):**
  > `"F1 Mercedes W13 Concept" (https://sketchfab.com/3d-models/f1-mercedes-w13-concept-b9e85594aec847f78883343d67ee97fb) by Nick Broad (https://sketchfab.com/nickbroad), licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/).`

---

### Car Candidate 4 — 2026 Redbull RB22
- **Status:** Shortlisted — Awaiting Selection
- **Platform:** Sketchfab
- **Creator:** `Dave Love SketchFab` ([Profile](https://sketchfab.com/Tyler_Dave))
- **Model URL:** https://sketchfab.com/3d-models/2026-redbull-rb22-0a3d24a58e0549d591a5a48c22eec383
- **Preview Thumbnail:** https://media.sketchfab.com/models/0a3d24a58e0549d591a5a48c22eec383/thumbnails/4beee314b4bb49d29963cb4cece83222/e9e73b40f4874ed5b93b5446a5c15005.jpeg
- **License:** Creative Commons Attribution (`CC BY 4.0`) — http://creativecommons.org/licenses/by/4.0/
- **Available Formats:** GLB (`29.31 MB`), glTF (`22.88 MB`)
- **Verified Specs:**
  - Triangles / Faces: `281,075`
  - Vertices: `160,138`
  - Materials: `23`
  - Textures: `24–26` (`4096px` max resolution)
  - PBR Workflow: `Undisclosed (pbrType: null in API)`
  - Animations: `0`
  - Separate Parts: `Undisclosed (inspect after download)`
- **Required Attribution (if selected):**
  > `"2026 Redbull RB22" (https://sketchfab.com/3d-models/2026-redbull-rb22-0a3d24a58e0549d591a5a48c22eec383) by Dave Love SketchFab (https://sketchfab.com/Tyler_Dave), licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/).`

---

### Car Candidate 5 — F1 2021 McLaren MCL35M
- **Status:** Shortlisted — Caution (Creator Description Mentions GP4 Game / Personal Use)
- **Platform:** Sketchfab
- **Creator:** `Excalibur` ([Profile](https://sketchfab.com/excalibur))
- **Model URL:** https://sketchfab.com/3d-models/f1-2021-mclaren-mcl35m-967ecec37468412083c40c62b3d7234d
- **Preview Thumbnail:** https://media.sketchfab.com/models/967ecec37468412083c40c62b3d7234d/thumbnails/f75cfd8475a541d09123ddfc3a849e60/8fcfae2210194a2e964b57146dd7ffa0.jpeg
- **License:** Tagged `CC BY 4.0` (http://creativecommons.org/licenses/by/4.0/), **with creator note:** *"F1 2021 McLaren MCL35M 3D model for Grand Prix 4 game... You can use it for personal projects. For public use, I will just ask you to credit me..."*
- **Available Formats:** GLB (`22.27 MB`), glTF (`19.76 MB`)
- **Verified Specs:**
  - Triangles / Faces: `102,081`
  - Vertices: `56,622`
  - Materials: `8`
  - Textures: `7` (`4096px` max resolution)
  - PBR Workflow: `Undisclosed (pbrType: null in API)`
  - Animations: `0`
- **Notes:** Needs attribution and verification of game-mod source provenance before public deployment.

---

### Car Candidate 6 — Scuderia Ferrari F1 SF23 2023
- **Status:** Shortlisted — Heavy Showcase Only (Not Recommended Without Heavy Decimation)
- **Platform:** Sketchfab
- **Creator:** `Redgrund` ([Profile](https://sketchfab.com/redgrund))
- **Model URL:** https://sketchfab.com/3d-models/scuderia-ferrari-f1-sf23-2023-ecb0f812bc454331bbe721655b0780ec
- **Preview Thumbnail:** https://media.sketchfab.com/models/ecb0f812bc454331bbe721655b0780ec/thumbnails/24e8c2feba6746b6ba770c0f4fc6b42e/9d307048fa6b4083a234460285c00123.jpeg
- **License:** Creative Commons Attribution (`CC BY 4.0`) — http://creativecommons.org/licenses/by/4.0/
- **Available Formats:** GLB (`55.12 MB`), glTF (`35.95 MB`)
- **Verified Specs:**
  - Triangles / Faces: `713,064`
  - Vertices: `361,893`
  - Materials: `1`
  - Textures: `4–5` (`4096px` max resolution)
  - PBR Workflow: `metalness`
  - Animations: `0`
- **Notes:** Very high visual detail, but `713k` faces + `55.12 MB` GLB + single baked material makes it too heavy for mobile/browser real-time loading without decimation, and single-material layout prevents per-part recoloring.

---

### Car Candidate 7 — Aston Martin AMR23 S3 2023 | www.vecarz.com
- **Status:** Not Recommended for Public Website (License & Source Risk)
- **Platform:** Sketchfab
- **Creator:** `vecarz` ([Profile](https://sketchfab.com/heynic))
- **Model URL:** https://sketchfab.com/3d-models/aston-martin-amr23-s3-2023-wwwvecarzcom-4aff0e5da09c413d92a01a8f45a445ff
- **License:** `CC BY-NC 4.0` (NonCommercial) + creator description states sourced from third-party platforms solely for educational/display use.
- **Notes:** Excluded from primary recommendations due to `NC` restriction and unclear upstream source provenance.

---

### Car Candidate 8 (Paid / Commercial Option) — TurboSquid / CGTrader Licensed F1 Cars
- **Status:** Reference Option (Requires Explicit User Purchase Approval)
- **Platforms:**
  - TurboSquid Formula 1 Catalog: https://www.turbosquid.com (Formula 1 search) — typical Royalty-Free pricing `$20–$300+ USD` (e.g., 2025/2026 season cars and clean StemCell PBR assets).
  - CGTrader Racing Cars Catalog: https://www.cgtrader.com/3d-models/car/racing-car/f1 — Royalty-Free Commercial assets in FBX/OBJ/BLEND/glTF.
- **Notes:** Exact file size, polycount, and material breakdown vary by individual SKU; do **not** purchase without explicit user approval. Most free student/web prototypes work cleanly with `CC BY 4.0` Sketchfab models above at `$0`.

---

## 2. Racing Helmet Candidates (Archive Note — Feature Removed)

The standalone **Helmet Lab / 3D Helmet Designer** feature was removed from F1 ApexLab prior to Phase 3 so development concentrates solely on the 3D Car Studio experience. No external racing helmet 3D models are downloaded or used by the application.
