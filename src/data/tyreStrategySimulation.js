/**
 * Deterministic Educational F1 Tyre Strategy & Pit Stop Simulation Engine.
 *
 * MODEL ASSUMPTIONS & LIMITATIONS (ILLUSTRATIVE ONLY):
 * 1. Dry-weather slick compounds only (Soft, Medium, Hard) with fixed illustrative
 *    initial pace offsets and linear + threshold degradation rates.
 * 2. Constant base lap time across the race: fuel burn mass reduction, track rubber
 *    evolution, traffic/dirty air, weather changes, and Safety Cars / VSCs are NOT modeled.
 * 3. Pit stop time loss is modeled as a fixed pit-lane traversal delta applied on each
 *    selected pit-in lap; tyre warm-up out-lap variability is omitted.
 * 4. Fully deterministic: identical inputs always produce identical race times.
 */

export const STRATEGY_LIMITS = {
  minLaps: 20,
  maxLaps: 78,
  minBaseLapSec: 65,
  maxBaseLapSec: 125,
  minPitLossSec: 14,
  maxPitLossSec: 32,
  minDegMultiplier: 0.5,
  maxDegMultiplier: 2.0,
  maxPitStops: 3
};

export const STRATEGY_DEFAULTS = {
  totalLaps: 58,
  baseLapTimeSec: 90.0,
  startCompound: 'medium',
  pitStops: [{ id: 'stop-1', lap: 24, compound: 'hard' }],
  pitLaneLossSec: 22.0,
  degradationMultiplier: 1.0
};

export const DRY_TYRE_COMPOUNDS = [
  {
    id: 'soft',
    name: 'Soft',
    shortLabel: 'S',
    color: '#e10600',
    accentBorder: 'rgba(225, 6, 0, 0.55)',
    initialDeltaSec: -0.75, // Illustrative faster fresh pace vs Medium
    baseDegPerLapSec: 0.085,
    cliffLapThreshold: 14,
    cliffRateSec: 0.06,
    paceLabel: 'Highest Initial Grip',
    durabilityLabel: 'High Thermal Wear',
    description:
      'Maximum initial mechanical grip and rapid warm-up for early stint pace, paired with steeper thermal degradation over longer runs.'
  },
  {
    id: 'medium',
    name: 'Medium',
    shortLabel: 'M',
    color: '#ffd500',
    accentBorder: 'rgba(255, 213, 0, 0.55)',
    initialDeltaSec: 0.0, // Baseline reference compound
    baseDegPerLapSec: 0.048,
    cliffLapThreshold: 22,
    cliffRateSec: 0.035,
    paceLabel: 'Balanced Baseline Pace',
    durabilityLabel: 'Moderate Degradation',
    description:
      'Versatile race compound balancing competitive lap speed with predictable stint longevity.'
  },
  {
    id: 'hard',
    name: 'Hard',
    shortLabel: 'H',
    color: '#f1f5f9',
    accentBorder: 'rgba(241, 245, 249, 0.55)',
    initialDeltaSec: 0.55, // Illustrative slower fresh pace vs Medium
    baseDegPerLapSec: 0.024,
    cliffLapThreshold: 34,
    cliffRateSec: 0.02,
    paceLabel: 'Conservative Base Pace',
    durabilityLabel: 'Longest Stint Life',
    description:
      'Durable compound designed for long low-wear stints and sustained stability under high lateral loads.'
  }
];

export function getCompoundSpec(compoundId) {
  return DRY_TYRE_COMPOUNDS.find((c) => c.id === compoundId) || DRY_TYRE_COMPOUNDS[1];
}

export function calculateCompoundPerformanceOffset(compoundId) {
  return getCompoundSpec(compoundId).initialDeltaSec;
}

/**
 * Computes illustrative lap-time penalty (seconds) due to tyre wear on stint lap `k` (1-indexed).
 */
export function calculateLapDegradationPenalty(
  compoundId,
  stintLapNumber,
  degradationMultiplier = 1.0
) {
  const spec = getCompoundSpec(compoundId);
  const k = Math.max(1, Math.floor(stintLapNumber));
  const mult = Math.max(
    STRATEGY_LIMITS.minDegMultiplier,
    Math.min(STRATEGY_LIMITS.maxDegMultiplier, Number(degradationMultiplier) || 1.0)
  );
  const age = k - 1;
  const linearWear = age * spec.baseDegPerLapSec * mult;
  const cliffLaps = Math.max(0, k - spec.cliffLapThreshold);
  const extendedWear = cliffLaps * spec.cliffRateSec * mult;
  return linearWear + extendedWear;
}

/**
 * Validates user strategy inputs and returns clear errors/warnings without mutating.
 */
export function validateStrategyConfig(config) {
  const totalLaps = Math.floor(Number(config?.totalLaps) || STRATEGY_DEFAULTS.totalLaps);
  const stops = Array.isArray(config?.pitStops) ? config.pitStops : [];
  const errors = [];
  const warnings = [];

  if (totalLaps < STRATEGY_LIMITS.minLaps || totalLaps > STRATEGY_LIMITS.maxLaps) {
    errors.push(`Race distance must be between ${STRATEGY_LIMITS.minLaps} and ${STRATEGY_LIMITS.maxLaps} laps.`);
  }

  const seenLaps = new Set();
  let prevLap = 0;
  stops.forEach((stop, index) => {
    const lap = Math.floor(Number(stop.lap));
    if (!Number.isFinite(lap) || lap < 2 || lap >= totalLaps) {
      errors.push(`Pit stop #${index + 1} (Lap ${stop.lap}) must occur between Lap 2 and Lap ${totalLaps - 1}.`);
    } else if (seenLaps.has(lap)) {
      errors.push(`Pit stop #${index + 1} overlaps another pit stop on Lap ${lap}.`);
    } else if (lap <= prevLap) {
      errors.push(`Pit stop #${index + 1} must be scheduled after the previous pit stop.`);
    }
    seenLaps.add(lap);
    prevLap = lap;
  });

  const usedCompounds = new Set([config?.startCompound || 'medium', ...stops.map((s) => s.compound)]);
  if (usedCompounds.size < 2) {
    warnings.push('FIA dry-race regulations normally require using at least two different dry compounds.');
  }
  if (stops.length === 0) {
    warnings.push('Zero-stop dry strategies are non-compliant under standard FIA dry-race rules.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Computes ordered tyre stints from race distance, starting tyre, and pit stop events.
 */
export function calculateStintPlan(totalLaps, startCompound = 'medium', pitStops = []) {
  const safeLaps = Math.max(
    STRATEGY_LIMITS.minLaps,
    Math.min(STRATEGY_LIMITS.maxLaps, Math.floor(Number(totalLaps) || STRATEGY_DEFAULTS.totalLaps))
  );

  // Keep valid sorted unique stop laps within [2, safeLaps - 1]
  const cleanStops = [];
  const usedLaps = new Set();
  [...(pitStops || [])]
    .map((s) => ({
      ...s,
      lap: Math.floor(Number(s.lap)),
      compound: getCompoundSpec(s.compound).id
    }))
    .filter((s) => Number.isFinite(s.lap) && s.lap >= 2 && s.lap <= safeLaps - 1)
    .sort((a, b) => a.lap - b.lap)
    .forEach((stop) => {
      if (!usedLaps.has(stop.lap)) {
        usedLaps.add(stop.lap);
        cleanStops.push(stop);
      }
    });

  const stints = [];
  let currentStart = 1;
  let currentCompound = getCompoundSpec(startCompound).id;

  cleanStops.forEach((stop, idx) => {
    stints.push({
      stintIndex: idx + 1,
      compoundId: currentCompound,
      compound: getCompoundSpec(currentCompound),
      startLap: currentStart,
      endLap: stop.lap,
      lengthLaps: stop.lap - currentStart + 1,
      pitInLap: stop.lap,
      pitStopId: stop.id || `stop-${idx + 1}`
    });
    currentStart = stop.lap + 1;
    currentCompound = stop.compound;
  });

  stints.push({
    stintIndex: cleanStops.length + 1,
    compoundId: currentCompound,
    compound: getCompoundSpec(currentCompound),
    startLap: currentStart,
    endLap: safeLaps,
    lengthLaps: safeLaps - currentStart + 1,
    pitInLap: null,
    pitStopId: null
  });

  return { stints, cleanStops, totalLaps: safeLaps };
}

/**
 * Pure lap-time calculation including base pace, compound offset, degradation, and pit loss.
 */
export function calculateEstimatedLapTime({
  baseLapTimeSec = STRATEGY_DEFAULTS.baseLapTimeSec,
  compoundId = 'medium',
  stintLapNumber = 1,
  degradationMultiplier = 1.0,
  isPitInLap = false,
  pitLaneLossSec = STRATEGY_DEFAULTS.pitLaneLossSec
}) {
  const paceOffset = calculateCompoundPerformanceOffset(compoundId);
  const degPenalty = calculateLapDegradationPenalty(
    compoundId,
    stintLapNumber,
    degradationMultiplier
  );
  const pitLoss = isPitInLap ? Math.max(0, Number(pitLaneLossSec) || 0) : 0;

  return {
    paceOffsetSec: paceOffset,
    degPenaltySec: degPenalty,
    pitLossSec: pitLoss,
    lapTimeSec: baseLapTimeSec + paceOffset + degPenalty + pitLoss
  };
}

/**
 * Runs a full deterministic race strategy simulation lap-by-lap.
 */
export function simulateRaceStrategy(config = {}) {
  const totalLaps = Math.max(
    STRATEGY_LIMITS.minLaps,
    Math.min(STRATEGY_LIMITS.maxLaps, Math.floor(Number(config.totalLaps) || STRATEGY_DEFAULTS.totalLaps))
  );
  const baseLapTimeSec = Math.max(
    STRATEGY_LIMITS.minBaseLapSec,
    Math.min(STRATEGY_LIMITS.maxBaseLapSec, Number(config.baseLapTimeSec) || STRATEGY_DEFAULTS.baseLapTimeSec)
  );
  const pitLaneLossSec = Math.max(
    STRATEGY_LIMITS.minPitLossSec,
    Math.min(STRATEGY_LIMITS.maxPitLossSec, Number(config.pitLaneLossSec) || STRATEGY_DEFAULTS.pitLaneLossSec)
  );
  const degradationMultiplier = Math.max(
    STRATEGY_LIMITS.minDegMultiplier,
    Math.min(STRATEGY_LIMITS.maxDegMultiplier, Number(config.degradationMultiplier) || 1.0)
  );

  const { stints, cleanStops } = calculateStintPlan(
    totalLaps,
    config.startCompound || STRATEGY_DEFAULTS.startCompound,
    config.pitStops || []
  );

  const laps = [];
  let cumulativeTimeSec = 0;
  let totalPitLossSec = 0;

  const enrichedStints = stints.map((stint) => {
    let stintTimeSec = 0;
    let stintDegSec = 0;

    for (let lap = stint.startLap; lap <= stint.endLap; lap += 1) {
      const stintLapNumber = lap - stint.startLap + 1;
      const isPitInLap = stint.pitInLap === lap;
      const calc = calculateEstimatedLapTime({
        baseLapTimeSec,
        compoundId: stint.compoundId,
        stintLapNumber,
        degradationMultiplier,
        isPitInLap,
        pitLaneLossSec
      });

      cumulativeTimeSec += calc.lapTimeSec;
      stintTimeSec += calc.lapTimeSec;
      stintDegSec += calc.degPenaltySec;
      totalPitLossSec += calc.pitLossSec;

      laps.push({
        lap,
        stintIndex: stint.stintIndex,
        compoundId: stint.compoundId,
        stintLapNumber,
        degPenaltySec: calc.degPenaltySec,
        pitLossSec: calc.pitLossSec,
        lapTimeSec: calc.lapTimeSec,
        cumulativeTimeSec
      });
    }

    return {
      ...stint,
      totalStintTimeSec: stintTimeSec,
      averageStintLapSec: stintTimeSec / Math.max(1, stint.lengthLaps),
      totalDegSec: stintDegSec
    };
  });

  const compoundsUsed = [...new Set(enrichedStints.map((s) => s.compoundId))];

  return {
    totalLaps,
    baseLapTimeSec,
    pitLaneLossSec,
    degradationMultiplier,
    stints: enrichedStints,
    pitStops: cleanStops,
    laps,
    totalRaceTimeSec: cumulativeTimeSec,
    averageLapTimeSec: cumulativeTimeSec / Math.max(1, totalLaps),
    pitStopCount: cleanStops.length,
    totalPitLossSec,
    stintCount: enrichedStints.length,
    compoundsUsed,
    satisfiesDryCompoundRule: compoundsUsed.length >= 2 && cleanStops.length >= 1
  };
}

/**
 * Generates comparative tyre degradation curves for Soft, Medium, and Hard across `curveLaps`.
 */
export function buildDegradationCurveData(curveLaps = 35, degradationMultiplier = 1.0) {
  const safeLaps = Math.max(10, Math.min(STRATEGY_LIMITS.maxLaps, Math.floor(curveLaps)));
  return DRY_TYRE_COMPOUNDS.map((compound) => {
    const points = [];
    for (let lap = 1; lap <= safeLaps; lap += 1) {
      points.push({
        lap,
        penaltySec: calculateLapDegradationPenalty(compound.id, lap, degradationMultiplier)
      });
    }
    return {
      compoundId: compound.id,
      name: compound.name,
      color: compound.color,
      points
    };
  });
}

/**
 * Builds 3 scaled baseline comparison presets over the same distance/track settings.
 */
export function getDefaultStrategyPresets(referenceConfig = STRATEGY_DEFAULTS) {
  const totalLaps = Math.max(
    STRATEGY_LIMITS.minLaps,
    Math.min(STRATEGY_LIMITS.maxLaps, Math.floor(Number(referenceConfig.totalLaps) || STRATEGY_DEFAULTS.totalLaps))
  );
  const stopOne = Math.max(4, Math.min(totalLaps - 4, Math.round(totalLaps * 0.42)));
  const twoStopFirst = Math.max(3, Math.min(totalLaps - 8, Math.round(totalLaps * 0.28)));
  const twoStopSecond = Math.max(twoStopFirst + 4, Math.min(totalLaps - 3, Math.round(totalLaps * 0.64)));
  const conservativeStop = Math.max(5, Math.min(totalLaps - 3, Math.round(totalLaps * 0.6)));

  const shared = {
    totalLaps,
    baseLapTimeSec: referenceConfig.baseLapTimeSec ?? STRATEGY_DEFAULTS.baseLapTimeSec,
    pitLaneLossSec: referenceConfig.pitLaneLossSec ?? STRATEGY_DEFAULTS.pitLaneLossSec,
    degradationMultiplier: referenceConfig.degradationMultiplier ?? 1.0
  };

  return [
    {
      id: 'preset-one-stop',
      name: 'One-Stop Strategy',
      tag: 'BALANCED',
      summary: `Medium (Laps 1–${stopOne}) → Hard (Laps ${stopOne + 1}–${totalLaps})`,
      config: {
        ...shared,
        startCompound: 'medium',
        pitStops: [{ id: 'p1-s1', lap: stopOne, compound: 'hard' }]
      }
    },
    {
      id: 'preset-two-stop',
      name: 'Two-Stop Aggressive',
      tag: 'AGGRESSIVE PACE',
      summary: `Soft → Medium → Soft across ${totalLaps} laps`,
      config: {
        ...shared,
        startCompound: 'soft',
        pitStops: [
          { id: 'p2-s1', lap: twoStopFirst, compound: 'medium' },
          { id: 'p2-s2', lap: twoStopSecond, compound: 'soft' }
        ]
      }
    },
    {
      id: 'preset-conservative',
      name: 'Conservative Durability',
      tag: 'LOW WEAR',
      summary: `Hard (Laps 1–${conservativeStop}) → Medium (Laps ${conservativeStop + 1}–${totalLaps})`,
      config: {
        ...shared,
        startCompound: 'hard',
        pitStops: [{ id: 'p3-s1', lap: conservativeStop, compound: 'medium' }]
      }
    }
  ];
}

/**
 * Simulates the user's custom strategy alongside the 3 baseline presets and computes time deltas.
 */
export function compareStrategies(customConfig = STRATEGY_DEFAULTS) {
  const customSim = simulateRaceStrategy(customConfig);
  const presets = getDefaultStrategyPresets(customConfig).map((preset) => ({
    id: preset.id,
    name: preset.name,
    tag: preset.tag,
    summary: preset.summary,
    isCustom: false,
    config: preset.config,
    sim: simulateRaceStrategy(preset.config)
  }));

  const entries = [
    {
      id: 'custom-strategy',
      name: 'Your Custom Strategy',
      tag: 'ACTIVE BUILD',
      summary: customSim.stints
        .map((s) => `${s.compound.name} (${s.lengthLaps}L)`)
        .join(' → '),
      isCustom: true,
      config: customConfig,
      sim: customSim
    },
    ...presets
  ];

  const minTimeSec = Math.min(...entries.map((e) => e.sim.totalRaceTimeSec));

  return entries.map((entry) => ({
    ...entry,
    isFastest: Math.abs(entry.sim.totalRaceTimeSec - minTimeSec) < 0.001,
    deltaToFastestSec: entry.sim.totalRaceTimeSec - minTimeSec,
    deltaToCustomSec: entry.sim.totalRaceTimeSec - customSim.totalRaceTimeSec
  }));
}

export function formatRaceTime(totalSeconds) {
  const sec = Math.max(0, Number(totalSeconds) || 0);
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = (sec % 60).toFixed(2).padStart(5, '0');
  return hours > 0 ? `${hours}h ${String(mins).padStart(2, '0')}m ${rem}s` : `${mins}m ${rem}s`;
}

export function formatLapTime(seconds) {
  const sec = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(3).padStart(6, '0');
  return `${mins}:${rem}`;
}

export const STRATEGY_EDUCATION_TOPICS = [
  {
    id: 'softer-faster',
    question: 'Why are softer tyres generally faster initially?',
    answer:
      'Softer rubber compounds deform more readily to key into microscopic road surface roughness and reach optimal operating temperature quickly, generating greater initial mechanical grip.'
  },
  {
    id: 'why-degradation',
    question: 'Why does tyre degradation occur?',
    answer:
      'Sustained cornering shear and high core temperatures break down compound polymers and abrade tread thickness, reducing adhesion and lengthening lap times over a stint.'
  },
  {
    id: 'why-pit-loss',
    question: 'Why do pit stops cost time?',
    answer:
      'Cars must decelerate down the speed-limited pit lane (typically 60–80 km/h) and stop for tyre fitting instead of running at full racing speed on track—costing roughly 18–26 seconds per stop depending on circuit layout.'
  },
  {
    id: 'one-vs-two-stop',
    question: 'One-stop versus two-stop strategies',
    answer:
      'A one-stop minimizes pit-lane time loss by managing longer stints on harder rubber. A two-stop pays a second pit loss penalty, aiming to recover that time via fresher, softer compounds pushing harder.'
  },
  {
    id: 'dry-compound-rule',
    question: 'Tyre compound regulations for dry races',
    answer:
      'Unless wet/intermediate tyres are fitted, FIA sporting rules normally require drivers to use at least two distinct dry-weather specifications (e.g., Soft, Medium, or Hard) during a Grand Prix.'
  },
  {
    id: 'safety-car-impact',
    question: 'How safety cars can influence strategy',
    answer:
      'When a Safety Car or VSC slows field speeds, pitting costs significantly less time relative to rivals cruising at reduced speed—often creating an opportunistic pit window. (Note: this educational simulator uses constant green-flag timing and does not model Safety Cars.)'
  }
];
