/**
 * Deterministic Fictional F1 Telemetry & Lap Analysis Engine.
 *
 * DISCLAIMER:
 * All track coordinates, speed traces, throttle/brake inputs, gears, and lap times
 * are fictional, locally generated educational data. They do NOT represent official F1
 * telemetry, real drivers, or physical FIA timing circuits.
 */

export const FICTIONAL_CIRCUIT_INFO = {
  id: 'apexring-fictional',
  name: 'ApexRing International (Fictional Layout)',
  lengthKm: 4.8,
  lengthMeters: 4800,
  turnsLabel: '7 Simulated Track Segments'
};

export const TELEMETRY_SEGMENTS = [
  {
    id: 'start-straight',
    number: 1,
    name: 'Start/Finish Straight',
    shortName: 'S/F Straight',
    zoneType: 'straight',
    startNorm: 0.0,
    endNorm: 0.11,
    color: '#00d2be'
  },
  {
    id: 'accel-zone',
    number: 2,
    name: 'Sector 1 Acceleration Zone',
    shortName: 'Accel Zone',
    zoneType: 'accel',
    startNorm: 0.11,
    endNorm: 0.23,
    color: '#10b981'
  },
  {
    id: 'high-speed-corner',
    number: 3,
    name: 'High-Speed Sweeper',
    shortName: 'High-Speed',
    zoneType: 'corner',
    startNorm: 0.23,
    endNorm: 0.37,
    color: '#38bdf8'
  },
  {
    id: 'heavy-braking',
    number: 4,
    name: 'Heavy Braking Zone',
    shortName: 'Heavy Brake',
    zoneType: 'braking',
    startNorm: 0.37,
    endNorm: 0.48,
    color: '#e10600'
  },
  {
    id: 'medium-corner',
    number: 5,
    name: 'Medium-Speed Corner',
    shortName: 'Med Corner',
    zoneType: 'corner',
    startNorm: 0.48,
    endNorm: 0.63,
    color: '#f59e0b'
  },
  {
    id: 'low-hairpin',
    number: 6,
    name: 'Low-Speed Hairpin',
    shortName: 'Hairpin',
    zoneType: 'braking',
    startNorm: 0.63,
    endNorm: 0.78,
    color: '#fb7185'
  },
  {
    id: 'final-straight',
    number: 7,
    name: 'Final Straight',
    shortName: 'Final Straight',
    zoneType: 'straight',
    startNorm: 0.78,
    endNorm: 1.0,
    color: '#00d2be'
  }
];

/**
 * Closed stylized fictional track loop waypoints normalized around viewBox (560 x 270).
 * Progress `t` interpolates directly along this closed loop so car marker matches path geometry.
 */
const CIRCUIT_WAYPOINTS = [
  { t: 0.0, x: 255, y: 222 }, // Start/Finish gantry
  { t: 0.06, x: 350, y: 222 }, // End of S/F straight
  { t: 0.11, x: 438, y: 220 }, // T1 braking/accel entry
  { t: 0.18, x: 492, y: 196 }, // Accel ramp out of S1
  { t: 0.24, x: 504, y: 142 }, // High-speed outer bend start
  { t: 0.31, x: 472, y: 84 }, // High-speed apex
  { t: 0.37, x: 404, y: 66 }, // High-speed exit
  { t: 0.43, x: 342, y: 58 }, // Heavy braking approach
  { t: 0.48, x: 274, y: 58 }, // Heavy braking apex entry
  { t: 0.55, x: 226, y: 98 }, // Medium-speed S bend 1
  { t: 0.62, x: 184, y: 112 }, // Medium-speed S exit
  { t: 0.68, x: 122, y: 74 }, // Hairpin approach
  { t: 0.725, x: 74, y: 94 }, // Low-speed hairpin apex
  { t: 0.78, x: 84, y: 166 }, // Hairpin exit onto final straight
  { t: 0.87, x: 128, y: 214 }, // Final straight sweep
  { t: 0.94, x: 192, y: 222 }, // Approaching line
  { t: 1.0, x: 255, y: 222 }
];

export function getCircuitPointAtProgress(normProgress) {
  const t = Math.max(0, Math.min(1, Number(normProgress) || 0));
  for (let i = 0; i < CIRCUIT_WAYPOINTS.length - 1; i += 1) {
    const a = CIRCUIT_WAYPOINTS[i];
    const b = CIRCUIT_WAYPOINTS[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(1e-6, b.t - a.t);
      const local = (t - a.t) / span;
      return {
        x: a.x + (b.x - a.x) * local,
        y: a.y + (b.y - a.y) * local
      };
    }
  }
  return { x: CIRCUIT_WAYPOINTS[0].x, y: CIRCUIT_WAYPOINTS[0].y };
}

export function buildSegmentSvgPaths(steps = 140) {
  return TELEMETRY_SEGMENTS.map((seg) => {
    const pts = [];
    const subSteps = 22;
    for (let i = 0; i <= subSteps; i += 1) {
      const t = seg.startNorm + ((seg.endNorm - seg.startNorm) * i) / subSteps;
      const p = getCircuitPointAtProgress(t);
      pts.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
    }
    const midPt = getCircuitPointAtProgress((seg.startNorm + seg.endNorm) / 2);
    return {
      ...seg,
      d: pts.join(' '),
      labelX: midPt.x,
      labelY: midPt.y
    };
  });
}

export const TELEMETRY_PROFILES = [
  {
    id: 'aggressive',
    name: 'Aggressive Attack',
    shortName: 'Aggressive',
    tag: 'LATE BRAKING',
    color: '#e10600',
    description:
      'Brakes noticeably deeper into heavy braking zones with sharp 100% throttle bursts on exit, trading higher brake wear for corner-entry gain.',
    // Keyframe control points across normalized lap distance t in [0, 1]
    keyframes: [
      { t: 0.0, speed: 306, throttle: 100, brake: 0 },
      { t: 0.09, speed: 318, throttle: 100, brake: 0 },
      { t: 0.12, speed: 222, throttle: 24, brake: 54 },
      { t: 0.17, speed: 248, throttle: 94, brake: 0 },
      { t: 0.23, speed: 284, throttle: 100, brake: 0 },
      { t: 0.3, speed: 244, throttle: 68, brake: 8 },
      { t: 0.37, speed: 292, throttle: 100, brake: 0 },
      { t: 0.41, speed: 309, throttle: 100, brake: 0 },
      { t: 0.44, speed: 175, throttle: 0, brake: 98 },
      { t: 0.475, speed: 108, throttle: 0, brake: 78 },
      { t: 0.52, speed: 162, throttle: 86, brake: 0 },
      { t: 0.57, speed: 148, throttle: 58, brake: 18 },
      { t: 0.63, speed: 214, throttle: 100, brake: 0 },
      { t: 0.685, speed: 228, throttle: 100, brake: 0 },
      { t: 0.72, speed: 82, throttle: 0, brake: 100 },
      { t: 0.76, speed: 118, throttle: 78, brake: 0 },
      { t: 0.84, speed: 256, throttle: 100, brake: 0 },
      { t: 0.94, speed: 314, throttle: 100, brake: 0 },
      { t: 1.0, speed: 308, throttle: 100, brake: 0 }
    ]
  },
  {
    id: 'smooth',
    name: 'Smooth Consistency',
    shortName: 'Smooth',
    tag: 'HIGH APEX SPEED',
    color: '#00d2be',
    description:
      'Carries higher minimum rolling speed through sweepers and chicanes with progressive trail-braking and measured exit throttle modulation.',
    keyframes: [
      { t: 0.0, speed: 304, throttle: 100, brake: 0 },
      { t: 0.085, speed: 314, throttle: 100, brake: 0 },
      { t: 0.125, speed: 234, throttle: 42, brake: 36 },
      { t: 0.17, speed: 256, throttle: 92, brake: 0 },
      { t: 0.23, speed: 286, throttle: 100, brake: 0 },
      { t: 0.3, speed: 258, throttle: 82, brake: 0 },
      { t: 0.37, speed: 294, throttle: 100, brake: 0 },
      { t: 0.4, speed: 304, throttle: 100, brake: 0 },
      { t: 0.435, speed: 184, throttle: 0, brake: 82 },
      { t: 0.475, speed: 122, throttle: 16, brake: 48 },
      { t: 0.52, speed: 170, throttle: 82, brake: 0 },
      { t: 0.57, speed: 162, throttle: 72, brake: 6 },
      { t: 0.63, speed: 216, throttle: 98, brake: 0 },
      { t: 0.675, speed: 220, throttle: 94, brake: 0 },
      { t: 0.72, speed: 94, throttle: 0, brake: 86 },
      { t: 0.76, speed: 128, throttle: 76, brake: 0 },
      { t: 0.84, speed: 258, throttle: 100, brake: 0 },
      { t: 0.94, speed: 310, throttle: 100, brake: 0 },
      { t: 1.0, speed: 305, throttle: 100, brake: 0 }
    ]
  },
  {
    id: 'highspeed',
    name: 'High-Speed Focused',
    shortName: 'High-Speed',
    tag: 'LOW-DRAG VMAX',
    color: '#f59e0b',
    description:
      'Prioritizes straight-line terminal velocity using low-drag aero trim—peaking fastest down long straights while sacrificing slow-corner bite.',
    keyframes: [
      { t: 0.0, speed: 320, throttle: 100, brake: 0 },
      { t: 0.095, speed: 332, throttle: 100, brake: 0 },
      { t: 0.125, speed: 216, throttle: 18, brake: 62 },
      { t: 0.175, speed: 252, throttle: 96, brake: 0 },
      { t: 0.23, speed: 294, throttle: 100, brake: 0 },
      { t: 0.3, speed: 232, throttle: 58, brake: 14 },
      { t: 0.37, speed: 298, throttle: 100, brake: 0 },
      { t: 0.405, speed: 322, throttle: 100, brake: 0 },
      { t: 0.44, speed: 170, throttle: 0, brake: 95 },
      { t: 0.475, speed: 102, throttle: 0, brake: 80 },
      { t: 0.52, speed: 156, throttle: 88, brake: 0 },
      { t: 0.57, speed: 140, throttle: 54, brake: 22 },
      { t: 0.63, speed: 222, throttle: 100, brake: 0 },
      { t: 0.68, speed: 238, throttle: 100, brake: 0 },
      { t: 0.72, speed: 78, throttle: 0, brake: 96 },
      { t: 0.76, speed: 114, throttle: 82, brake: 0 },
      { t: 0.84, speed: 270, throttle: 100, brake: 0 },
      { t: 0.94, speed: 329, throttle: 100, brake: 0 },
      { t: 1.0, speed: 321, throttle: 100, brake: 0 }
    ]
  }
];

export function getTelemetryProfileById(id) {
  return TELEMETRY_PROFILES.find((p) => p.id === id) || TELEMETRY_PROFILES[0];
}

export function getSegmentForProgress(normProgress) {
  const t = Math.max(0, Math.min(0.9999, Number(normProgress) || 0));
  return (
    TELEMETRY_SEGMENTS.find((seg) => t >= seg.startNorm && t < seg.endNorm) ||
    TELEMETRY_SEGMENTS[TELEMETRY_SEGMENTS.length - 1]
  );
}

function interpolateKeyframes(keyframes, t) {
  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(1e-6, b.t - a.t);
      const u = (t - a.t) / span;
      return {
        speed: a.speed + (b.speed - a.speed) * u,
        throttle: a.throttle + (b.throttle - a.throttle) * u,
        brake: a.brake + (b.brake - a.brake) * u
      };
    }
  }
  const last = keyframes[keyframes.length - 1];
  return { speed: last.speed, throttle: last.throttle, brake: last.brake };
}

function deriveGearFromSpeed(speedKmh, brakePct) {
  if (speedKmh < 82) return 2;
  if (speedKmh < 118) return brakePct > 65 ? 2 : 3;
  if (speedKmh < 156) return 4;
  if (speedKmh < 198) return 5;
  if (speedKmh < 242) return 6;
  if (speedKmh < 284) return 7;
  return 8;
}

/**
 * Deterministically generates synchronized lap telemetry samples and integrates elapsed lap time.
 */
export function generateLapTelemetry(profileId = 'aggressive', sampleCount = 120) {
  const profile = getTelemetryProfileById(profileId);
  const count = Math.max(40, Math.floor(sampleCount));
  const totalMeters = FICTIONAL_CIRCUIT_INFO.lengthMeters;
  const stepMeters = totalMeters / (count - 1);

  const rawPoints = [];
  for (let i = 0; i < count; i += 1) {
    const progress = i / (count - 1);
    const interp = interpolateKeyframes(profile.keyframes, progress);
    const segment = getSegmentForProgress(progress);
    const speedKmh = Math.round(interp.speed * 10) / 10;
    const throttlePct = Math.round(Math.max(0, Math.min(100, interp.throttle)));
    const brakePct = Math.round(Math.max(0, Math.min(100, interp.brake)));
    const gear = deriveGearFromSpeed(speedKmh, brakePct);

    rawPoints.push({
      index: i,
      progress,
      distanceMeters: Math.round(progress * totalMeters),
      speedKmh,
      throttlePct,
      brakePct,
      gear,
      segmentId: segment.id,
      segmentName: segment.name,
      segmentNumber: segment.number,
      segmentColor: segment.color,
      elapsedTimeSec: 0
    });
  }

  // Trapezoidal physical time integration from vehicle velocity
  let elapsed = 0;
  for (let i = 1; i < rawPoints.length; i += 1) {
    const vPrevMs = Math.max(10, rawPoints[i - 1].speedKmh / 3.6);
    const vCurrMs = Math.max(10, rawPoints[i].speedKmh / 3.6);
    const avgMs = (vPrevMs + vCurrMs) * 0.5;
    elapsed += stepMeters / avgMs;
    rawPoints[i].elapsedTimeSec = Math.round(elapsed * 1000) / 1000;
  }

  return {
    profile,
    samples: rawPoints,
    totalTimeSec: rawPoints[rawPoints.length - 1].elapsedTimeSec
  };
}

/**
 * Pure lap analysis summary from generated telemetry samples.
 */
export function analyzeTelemetryProfile(lapData) {
  const samples = lapData?.samples || [];
  if (!samples.length) {
    return {
      maxSpeedKmh: 0,
      minCornerSpeedKmh: 0,
      averageSpeedKmh: 0,
      fullThrottlePct: 0,
      brakingPct: 0,
      heavyBrakingZones: 0,
      estimatedLapTimeSec: 0,
      maxGear: 1
    };
  }

  let maxSpeed = -Infinity;
  let minSpeed = Infinity;
  let fullThrottleCount = 0;
  let brakingCount = 0;
  let heavyBrakingZones = 0;
  let inHeavyZone = false;
  let maxGear = 1;

  samples.forEach((s) => {
    if (s.speedKmh > maxSpeed) maxSpeed = s.speedKmh;
    if (s.speedKmh < minSpeed) minSpeed = s.speedKmh;
    if (s.throttlePct >= 95) fullThrottleCount += 1;
    if (s.brakePct >= 15) brakingCount += 1;
    if (s.gear > maxGear) maxGear = s.gear;

    if (s.brakePct >= 70 && !inHeavyZone) {
      heavyBrakingZones += 1;
      inHeavyZone = true;
    } else if (s.brakePct < 45) {
      inHeavyZone = false;
    }
  });

  const totalTimeSec = lapData.totalTimeSec || samples[samples.length - 1].elapsedTimeSec || 1;
  const averageSpeedKmh = FICTIONAL_CIRCUIT_INFO.lengthKm / (totalTimeSec / 3600);

  return {
    maxSpeedKmh: Math.round(maxSpeed),
    minCornerSpeedKmh: Math.round(minSpeed),
    averageSpeedKmh: Math.round(averageSpeedKmh * 10) / 10,
    fullThrottlePct: Math.round((fullThrottleCount / samples.length) * 100),
    brakingPct: Math.round((brakingCount / samples.length) * 100),
    heavyBrakingZones,
    estimatedLapTimeSec: totalTimeSec,
    maxGear
  };
}

/**
 * Interpolates or selects the closest synchronized sample for a given normalized lap progress `[0..1]`.
 */
export function getSampleAtProgress(samples, progress) {
  if (!samples || !samples.length) return null;
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  const idx = Math.round(clamped * (samples.length - 1));
  return samples[idx];
}

/**
 * Compares two simulated driving profiles cleanly without modifying either trace.
 */
export function compareTelemetryProfiles(primaryId, compareId) {
  const dataA = generateLapTelemetry(primaryId);
  const dataB = generateLapTelemetry(compareId);
  const analysisA = analyzeTelemetryProfile(dataA);
  const analysisB = analyzeTelemetryProfile(dataB);

  return {
    primary: { data: dataA, analysis: analysisA },
    comparison: { data: dataB, analysis: analysisB },
    deltas: {
      lapTimeSec: analysisA.estimatedLapTimeSec - analysisB.estimatedLapTimeSec,
      maxSpeedKmh: analysisA.maxSpeedKmh - analysisB.maxSpeedKmh,
      avgSpeedKmh:
        Math.round((analysisA.averageSpeedKmh - analysisB.averageSpeedKmh) * 10) / 10,
      fullThrottlePct: analysisA.fullThrottlePct - analysisB.fullThrottlePct,
      brakingPct: analysisA.brakingPct - analysisB.brakingPct,
      heavyZones: analysisA.heavyBrakingZones - analysisB.heavyBrakingZones
    }
  };
}

export function formatTelemetryLapTime(seconds) {
  const sec = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(3).padStart(6, '0');
  return `${mins}:${rem}`;
}

export const TELEMETRY_EDUCATION_CARDS = [
  {
    id: 'braking',
    title: 'Heavy Braking & Trail Braking',
    summary:
      'At high speed, maximum aerodynamic downforce presses tyres into the asphalt, allowing peak ~100% initial brake pressure before bleeding pressure off smoothly ("trail braking") as downforce decays into the apex.'
  },
  {
    id: 'throttle',
    title: 'Throttle Application & Traction',
    summary:
      'Exiting slow corners requires progressive throttle modulation so rear hybrid torque does not exceed tyre traction; once the steering angle unwinds, throttle returns cleanly to 100%.'
  },
  {
    id: 'cornering',
    title: 'Minimum Cornering Speed vs. Vmax',
    summary:
      'Higher apex speeds preserve momentum down the following straight, whereas late braking or low-drag trim sacrifices apex roll speed in exchange for corner-entry gain or straight-line speed.'
  },
  {
    id: 'gears',
    title: '8-Speed Gear Selection',
    summary:
      'Drivers downshift sequentially under braking to keep engine RPM responsive in the power band and provide controlled engine braking before climbing back to 8th gear down long straights.'
  }
];
