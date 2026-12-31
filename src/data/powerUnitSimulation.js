/**
 * Deterministic Educational F1 Hybrid Power Unit & Energy Recovery Engine.
 *
 * MODEL ASSUMPTIONS & LIMITATIONS (ILLUSTRATIVE ONLY):
 * 1. Uses Energy (MJ) = Power (kW) * Time (s) / 1000 across 7 deterministic fictional lap segments.
 * 2. Distinguishes 2022–2025 Hybrid Architecture (with MGU-H, 120 kW MGU-K) from 2026 Hybrid
 *    Architecture (MGU-H removed, higher electrical MGU-K capacity up to 350 kW).
 * 3. Energy Store capacity is modeled as a strict bounded buffer [0, capacityMj]: excess recovery
 *    on a full battery is reported as unused recovery energy; empty-battery requests are reported
 *    as unmet deployment demand.
 * 4. Does NOT reproduce confidential FIA/team energy-management algorithms, full thermal maps,
 *    or real lap-time simulation coupling.
 */

export const POWER_UNIT_GENERATIONS = [
  {
    id: 'gen-2022-2025',
    name: '2022–2025 Hybrid Generation',
    shortName: '2022–2025 (W14 Era)',
    eraBadge: 'W14 HISTORICAL ERA',
    hasMguH: true,
    mguKMaxPowerKw: 120,
    mguHMaxPowerKw: 65, // Illustrative exhaust thermal recovery contribution
    batteryCapacityMj: 4.0, // Usable Energy Store capacity reference (MJ)
    summary:
      'Dual-MGU hybrid combining a 1.6L V6 turbo ICE, 120 kW kinetic MGU-K, and shaft-coupled thermal MGU-H for anti-lag and unlimited ES harvesting.'
  },
  {
    id: 'gen-2026',
    name: '2026 Hybrid Generation',
    shortName: '2026 Next-Gen PU',
    eraBadge: '2026 MGU-H REMOVED',
    hasMguH: false,
    mguKMaxPowerKw: 350, // Expanded 350 kW MGU-K output under 2026 regulations
    mguHMaxPowerKw: 0,
    batteryCapacityMj: 8.5, // Illustrative expanded usable ES cycle window (MJ)
    summary:
      'Simplified hybrid architecture removing the MGU-H while scaling electrical MGU-K power dramatically (up to 350 kW) to rely cleanly on kinetic braking and harvesting.'
  }
];

export const POWER_UNIT_COMPONENTS = [
  {
    id: 'ice',
    abbr: 'ICE',
    name: '1.6L V6 Internal Combustion Engine',
    presentIn: ['gen-2022-2025', 'gen-2026'],
    purpose: 'Converts chemical fuel energy into primary mechanical crankshaft torque.',
    energyInput: 'High-pressure racing fuel + compressed intake air',
    energyOutput: 'Mechanical crankshaft power + high-enthalpy exhaust gas',
    operatingConditions: 'Four-stroke 90° V6 capped up to 15,000 RPM; primary continuous propulsion across all lap segments.',
    explanation:
      'Forms the mechanical core of the F1 Power Unit. Exhaust gases leaving the cylinders spin the turbocharger turbine instead of venting wasted energy.'
  },
  {
    id: 'turbo',
    abbr: 'TC',
    name: 'Single-Stage Turbocharger',
    presentIn: ['gen-2022-2025', 'gen-2026'],
    purpose: 'Boosts intake air density into the V6 cylinders using exhaust gas flow.',
    energyInput: 'Exhaust gas pressure/heat (2022–2025 also receives MGU-H shaft assist)',
    energyOutput: 'Pressurized intake air charge to ICE',
    operatingConditions: 'Rotates over 100,000 RPM under full load; requires wastegate/compression control.',
    explanation:
      'Couples an exhaust turbine to a front air compressor. In 2022–2025 cars, the MGU-H prevented turbo lag off corners; in 2026 without MGU-H, high-power MGU-K fill compensates at low RPM.'
  },
  {
    id: 'mgu-k',
    abbr: 'MGU-K',
    name: 'Motor Generator Unit – Kinetic',
    presentIn: ['gen-2022-2025', 'gen-2026'],
    purpose: 'Bidirectional electrical machine harvesting braking energy and assisting drivetrain acceleration.',
    energyInput: 'Kinetic axle braking torque (Regen) OR HV DC electricity (Boost)',
    energyOutput: 'HV electricity to Energy Store OR mechanical torque to crankshaft/gearbox',
    operatingConditions: '120 kW max in 2022–2025 rules; scaled to 350 kW max in 2026.',
    explanation:
      'Acts as a generator under braking to slow the rear axle and charge the battery, then flips instantly into an electric motor on straights to deploy boost.'
  },
  {
    id: 'mgu-h',
    abbr: 'MGU-H',
    name: 'Motor Generator Unit – Heat (2022–2025 Only)',
    presentIn: ['gen-2022-2025'],
    purpose: 'Harvests thermal exhaust energy from the turbo shaft and eliminates turbo lag.',
    energyInput: 'Turbocharger shaft excess torque OR Battery electrical assist',
    energyOutput: 'Electrical energy to ES / MGU-K OR turbo spool torque',
    operatingConditions: 'Active strictly on 2022–2025 generation PUs; removed for 2026 regulations.',
    explanation:
      'Positioned between the split compressor and turbine on the turbo shaft. Although extraordinarily efficient, it was removed for 2026 to cut engineering complexity, cost, and noise-damping.'
  },
  {
    id: 'battery',
    abbr: 'ES',
    name: 'Energy Store (HV Battery Pack)',
    presentIn: ['gen-2022-2025', 'gen-2026'],
    purpose: 'Stores and supplies high-voltage DC electrical energy across the lap.',
    energyInput: 'Rectified electrical energy from MGU-K (and MGU-H in 2022–2025)',
    energyOutput: 'High-voltage DC supply to Control Electronics / MGU-K',
    operatingConditions: '20–25 kg regulated lithium-ion pack inside survival cell; bounded between 0% and 100% usable SoC.',
    explanation:
      'Acts as a fast cycling energy buffer rather than a heavy long-range EV battery. Filling it to 100% wastes surplus regen; draining it to 0% cuts electric straight-line boost ("clipping").'
  },
  {
    id: 'ce',
    abbr: 'CE',
    name: 'Control Electronics & Inverter',
    presentIn: ['gen-2022-2025', 'gen-2026'],
    purpose: 'Converts between battery DC and 3-phase MGU AC while enforcing FIA power & SoC limits.',
    energyInput: 'High-voltage DC (Battery) or AC (MGU recovery)',
    energyOutput: 'Regulated 3-phase power drive & battery charge current',
    operatingConditions: 'Liquid-cooled power electronics switching thousands of times per second.',
    explanation:
      'Routes recovered braking/heat power cleanly into the battery or directly to MGU-K deployment while tracking thermal and efficiency losses.'
  }
];

export const OPERATING_MODES = [
  {
    id: 'accel',
    name: 'Acceleration & Deployment',
    shortName: 'Acceleration',
    tone: 'cyan',
    summary: 'ICE + Turbo drive the wheels at full load while the Battery routes electrical power through Control Electronics to the MGU-K for maximum combined boost.'
  },
  {
    id: 'braking',
    name: 'Braking & Kinetic Recovery',
    shortName: 'Braking Regen',
    tone: 'emerald',
    summary: 'Fuel cut & deceleration reverse the MGU-K into a generator, converting rear-axle kinetic braking energy through Control Electronics back into the Energy Store.'
  },
  {
    id: 'cruise',
    name: 'Cruising & Conservation',
    shortName: 'Conservation',
    tone: 'amber',
    summary: 'Balanced partial-load cornering or fuel-saving phase where electrical deployment pauses so battery State of Charge is preserved for upcoming straights.'
  },
  {
    id: 'charge',
    name: 'Battery Charging & Management',
    shortName: 'Energy Charge',
    tone: 'purple',
    summary: 'Prioritizes replenishing Energy Store SoC—via exhaust MGU-H harvesting (2022–2025) and controlled MGU-K regeneration during lift-and-coast zones.'
  }
];

export const PU_LAP_SEGMENTS = [
  {
    id: 'sf-straight',
    number: 1,
    name: 'Start/Finish Straight',
    shortName: 'S/F Straight',
    durationSec: 6.2,
    deployFactor: 0.9,
    recoveryFactor: 0.0,
    mguHFactor: 0.85
  },
  {
    id: 'accel-zone',
    number: 2,
    name: 'Acceleration Zone',
    shortName: 'Accel Zone',
    durationSec: 6.8,
    deployFactor: 0.95,
    recoveryFactor: 0.0,
    mguHFactor: 0.9
  },
  {
    id: 'high-speed',
    number: 3,
    name: 'High-Speed Corner',
    shortName: 'High-Speed',
    durationSec: 8.0,
    deployFactor: 0.45,
    recoveryFactor: 0.15,
    mguHFactor: 0.5
  },
  {
    id: 'heavy-braking',
    number: 4,
    name: 'Heavy Braking Zone',
    shortName: 'Heavy Brake',
    durationSec: 4.5,
    deployFactor: 0.0,
    recoveryFactor: 1.0,
    mguHFactor: 0.15
  },
  {
    id: 'med-corner',
    number: 5,
    name: 'Medium-Speed Corner',
    shortName: 'Med Corner',
    durationSec: 9.2,
    deployFactor: 0.35,
    recoveryFactor: 0.25,
    mguHFactor: 0.45
  },
  {
    id: 'low-hairpin',
    number: 6,
    name: 'Low-Speed Hairpin',
    shortName: 'Hairpin',
    durationSec: 6.5,
    deployFactor: 0.15,
    recoveryFactor: 0.85,
    mguHFactor: 0.2
  },
  {
    id: 'final-straight',
    number: 7,
    name: 'Final Straight',
    shortName: 'Final Straight',
    durationSec: 11.4,
    deployFactor: 1.0,
    recoveryFactor: 0.0,
    mguHFactor: 0.95
  }
];

export const PU_MANAGEMENT_PROFILES = [
  {
    id: 'aggressive',
    name: 'Aggressive Deployment',
    shortName: 'Aggressive',
    tag: 'MAX ATTACK',
    deploymentIntensity: 0.95,
    recoveryIntensity: 0.8,
    summary: 'Requests near-maximum MGU-K boost on every exit and straight, risking battery depletion ("clipping") before final straight finishes.'
  },
  {
    id: 'balanced',
    name: 'Balanced Energy Management',
    shortName: 'Balanced',
    tag: 'TARGET SOC',
    deploymentIntensity: 0.72,
    recoveryIntensity: 0.88,
    summary: 'Synchronizes harvesting and deployment across the lap so electrical power remains available all the way to the chequered flag.'
  },
  {
    id: 'conservation',
    name: 'Energy Conservation',
    shortName: 'Conservation',
    tag: 'HARVEST BIAS',
    deploymentIntensity: 0.46,
    recoveryIntensity: 0.98,
    summary: 'Builds battery State of Charge reserve for an overtake push lap, though a full battery may leave surplus braking recovery unused.'
  }
];

export const PU_SIM_DEFAULTS = {
  generationId: 'gen-2022-2025',
  profileId: 'balanced',
  initialSocPct: 70,
  deploymentIntensity: 0.72,
  recoveryIntensity: 0.88,
  recoveryEfficiency: 0.82,
  deploymentEfficiency: 0.88
};

export const PU_SIM_LIMITS = {
  minSocPct: 10,
  maxSocPct: 100,
  minIntensity: 0.2,
  maxIntensity: 1.0,
  minEfficiency: 0.5,
  maxEfficiency: 0.95
};

export function getGenerationById(id) {
  return POWER_UNIT_GENERATIONS.find((g) => g.id === id) || POWER_UNIT_GENERATIONS[0];
}

export function getManagementProfileById(id) {
  return PU_MANAGEMENT_PROFILES.find((p) => p.id === id) || PU_MANAGEMENT_PROFILES[1];
}

/**
 * Computes physical energy (MJ) = Power (kW) * Time (s) / 1000.
 */
export function calculateEnergyMj(powerKw, durationSec) {
  return (Math.max(0, powerKw) * Math.max(0, durationSec)) / 1000;
}

/**
 * Computes net recovered energy (MJ) stored during a segment, honoring conversion efficiency
 * and returning unused overflow energy if battery hits capacity.
 */
export function computeSegmentRecovery({
  generation,
  segment,
  recoveryIntensity,
  recoveryEfficiency,
  currentBatteryMj
}) {
  const mguKPowerKw = generation.mguKMaxPowerKw * segment.recoveryFactor * recoveryIntensity;
  const mguHPowerKw = generation.hasMguH
    ? generation.mguHMaxPowerKw * segment.mguHFactor * recoveryIntensity
    : 0;

  const grossRecoveredMj = calculateEnergyMj(mguKPowerKw + mguHPowerKw, segment.durationSec);
  const netRecoveredIntoCellMj = grossRecoveredMj * recoveryEfficiency;

  const headroomMj = Math.max(0, generation.batteryCapacityMj - currentBatteryMj);
  const storedRecoveredMj = Math.min(headroomMj, netRecoveredIntoCellMj);
  const unusedRecoveryMj = Math.max(0, netRecoveredIntoCellMj - storedRecoveredMj);

  return {
    grossRecoveredMj,
    netRecoveredIntoCellMj,
    storedRecoveredMj,
    unusedRecoveryMj
  };
}

/**
 * Computes electrical energy deployed from the Energy Store during a segment, honoring
 * conversion efficiency and reporting unmet demand if battery reaches 0 MJ.
 */
export function computeSegmentDeployment({
  generation,
  segment,
  deploymentIntensity,
  deploymentEfficiency,
  availableBatteryMj
}) {
  const requestedPowerKw = generation.mguKMaxPowerKw * segment.deployFactor * deploymentIntensity;
  const requestedTrackEnergyMj = calculateEnergyMj(requestedPowerKw, segment.durationSec);
  const requiredBatteryDrawMj = requestedTrackEnergyMj / Math.max(0.1, deploymentEfficiency);

  const actualBatteryDrawMj = Math.min(availableBatteryMj, requiredBatteryDrawMj);
  const actualTrackDeployMj = actualBatteryDrawMj * deploymentEfficiency;
  const unmetDemandMj = Math.max(0, requestedTrackEnergyMj - actualTrackDeployMj);

  return {
    requestedTrackEnergyMj,
    actualBatteryDrawMj,
    actualTrackDeployMj,
    unmetDemandMj
  };
}

/**
 * Runs a complete bounded deterministic lap energy simulation across all 7 segments.
 */
export function simulateLapEnergyBalance(config = {}) {
  const generation = getGenerationById(config.generationId || PU_SIM_DEFAULTS.generationId);
  const initialSocPct = Math.max(
    PU_SIM_LIMITS.minSocPct,
    Math.min(PU_SIM_LIMITS.maxSocPct, Number(config.initialSocPct ?? PU_SIM_DEFAULTS.initialSocPct))
  );
  const deploymentIntensity = Math.max(
    PU_SIM_LIMITS.minIntensity,
    Math.min(PU_SIM_LIMITS.maxIntensity, Number(config.deploymentIntensity ?? PU_SIM_DEFAULTS.deploymentIntensity))
  );
  const recoveryIntensity = Math.max(
    PU_SIM_LIMITS.minIntensity,
    Math.min(PU_SIM_LIMITS.maxIntensity, Number(config.recoveryIntensity ?? PU_SIM_DEFAULTS.recoveryIntensity))
  );
  const recoveryEfficiency = Math.max(
    PU_SIM_LIMITS.minEfficiency,
    Math.min(PU_SIM_LIMITS.maxEfficiency, Number(config.recoveryEfficiency ?? PU_SIM_DEFAULTS.recoveryEfficiency))
  );
  const deploymentEfficiency = Math.max(
    PU_SIM_LIMITS.minEfficiency,
    Math.min(PU_SIM_LIMITS.maxEfficiency, Number(config.deploymentEfficiency ?? PU_SIM_DEFAULTS.deploymentEfficiency))
  );

  const initialEnergyMj = (initialSocPct / 100) * generation.batteryCapacityMj;
  let batteryMj = initialEnergyMj;

  let totalRecoveredMj = 0;
  let totalDeployedMj = 0;
  let totalUnusedRecoveryMj = 0;
  let totalUnmetDemandMj = 0;

  const segments = PU_LAP_SEGMENTS.map((seg) => {
    const startBatteryMj = batteryMj;

    const recovery = computeSegmentRecovery({
      generation,
      segment: seg,
      recoveryIntensity,
      recoveryEfficiency,
      currentBatteryMj: batteryMj
    });

    batteryMj = Math.min(generation.batteryCapacityMj, batteryMj + recovery.storedRecoveredMj);

    const deployment = computeSegmentDeployment({
      generation,
      segment: seg,
      deploymentIntensity,
      deploymentEfficiency,
      availableBatteryMj: batteryMj
    });

    batteryMj = Math.max(0, batteryMj - deployment.actualBatteryDrawMj);

    totalRecoveredMj += recovery.storedRecoveredMj;
    totalDeployedMj += deployment.actualTrackDeployMj;
    totalUnusedRecoveryMj += recovery.unusedRecoveryMj;
    totalUnmetDemandMj += deployment.unmetDemandMj;

    const endSocPct = (batteryMj / generation.batteryCapacityMj) * 100;

    return {
      ...seg,
      startBatteryMj,
      recoveredMj: recovery.storedRecoveredMj,
      deployedMj: deployment.actualTrackDeployMj,
      unusedRecoveryMj: recovery.unusedRecoveryMj,
      unmetDemandMj: deployment.unmetDemandMj,
      endBatteryMj: batteryMj,
      endSocPct
    };
  });

  const finalSocPct = (batteryMj / generation.batteryCapacityMj) * 100;

  return {
    generation,
    initialSocPct,
    initialEnergyMj,
    finalEnergyMj: batteryMj,
    finalSocPct,
    netDeltaMj: batteryMj - initialEnergyMj,
    totalRecoveredMj,
    totalDeployedMj,
    totalUnusedRecoveryMj,
    totalUnmetDemandMj,
    segments
  };
}

/**
 * Compares all 3 management profiles + user custom parameters on the selected PU generation.
 */
export function compareEnergyProfiles(baseConfig = {}) {
  return PU_MANAGEMENT_PROFILES.map((profile) => {
    const sim = simulateLapEnergyBalance({
      ...baseConfig,
      deploymentIntensity: profile.deploymentIntensity,
      recoveryIntensity: profile.recoveryIntensity
    });
    return {
      profile,
      sim
    };
  });
}

export const POWER_UNIT_EDUCATION = [
  {
    id: 'ice-vs-electric',
    question: 'Difference between ICE and electrical motor power',
    answer:
      'The 1.6L V6 ICE burns racing fuel for sustained mechanical propulsion, whereas the MGU-K electric motor delivers instant zero-lag torque from stored battery energy without extra fuel flow.'
  },
  {
    id: 'braking-regen',
    question: 'Why is energy recovered under braking?',
    answer:
      'Slowing down from over 300 km/h wastes enormous kinetic energy as brake disc heat unless harvested. Operating the MGU-K as a generator slows the rear axle while capturing megajoules of electricity.'
  },
  {
    id: 'mguk-vs-mguh',
    question: 'Difference between MGU-K and MGU-H',
    answer:
      'MGU-K is mechanically coupled to the crankshaft/drivetrain for kinetic braking recovery and straight-line boost. MGU-H sits on the turbocharger shaft, harvesting exhaust heat energy and eliminating turbo lag.'
  },
  {
    id: 'why-mguh-removed',
    question: 'Why was the MGU-H removed for 2026?',
    answer:
      'Removing the complex MGU-H lowers manufacturing costs, improves road-relevant hybrid transfer, opens opportunities for new PU manufacturers, and places much greater emphasis on kinetic recovery and higher MGU-K output.'
  },
  {
    id: 'soc-battery',
    question: 'Battery capacity and State of Charge (SoC)',
    answer:
      'An F1 Energy Store holds a modest charge window optimized for rapid cycling. If SoC hits 100%, extra regen is capped; if SoC drops to 0%, drivers lose electrical straight-line power ("clipping").'
  },
  {
    id: 'lap-management',
    question: 'Why teams manage deployment throughout a lap & why recovered ≠ deployed',
    answer:
      'Conversion efficiencies, thermal limits, and segment layout prevent 100% lossless recovery. Teams allocate electric boost strategically onto the longest straights to minimize lap time without running out early.'
  }
];
