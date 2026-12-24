/**
 * Modular F1 Team Car & Concept Livery Catalog.
 * Keeps team identity, palette, default livery configuration, and extensible
 * future per-team GLB model paths cleanly separated from UI components.
 *
 * NOTE: Non-Mercedes entries currently reuse the verified Mercedes F1 W14 GLB
 * mesh as a W14-based Concept Livery until genuine team-specific GLBs are added.
 */

export const TEAM_CAR_CATALOG = [
  {
    id: 'mercedes',
    name: 'Mercedes-AMG PETRONAS F1 Team',
    shortName: 'Mercedes',
    code: 'MER',
    base: 'Brackley, United Kingdom',
    engineSupplier: 'Mercedes-AMG',
    primaryColor: '#1b2026',
    secondaryColor: '#00d2be',
    accentColor: '#9ca3af',
    conceptLabel: 'Mercedes F1 W14 (Base Chassis)',
    isConceptLivery: false,
    description:
      'Brackley works team blending exposed carbon-weave stealth black bodywork with signature Petronas electric teal aerodynamic highlights.',
    modelSpec: {
      modelPath: '/models/car/mercedes-w14.glb',
      baseGeometry: 'Mercedes F1 W14 GLB',
      isConceptLivery: false,
      defaultShowDecals: true
    },
    defaultLivery: {
      presetId: 'mercedes',
      bodyColor: '#1b2026',
      noseColor: '#232931',
      frontWingColor: '#00d2be',
      rearWingColor: '#1b2026',
      sidepodsColor: '#161b21',
      engineCoverColor: '#1b2026',
      haloColor: '#00d2be',
      floorColor: '#0d0d0f',
      wheelRimColor: '#00d2be',
      tireColor: '#121316',
      brakeColor: '#00d2be',
      accentColor: '#00d2be',
      paintFinish: 'metallic',
      stripeStyle: 'cyber-lines',
      driverNumber: 44,
      customName: 'W14-SILVER-ARROW',
      showDecals: true,
      aeroConfig: {
        wingAngle: 'medium',
        sidepodStyle: 'slim',
        wheelStyle: 'aero-covers',
        floorVenturi: 'ground-effect-max'
      }
    }
  },
  {
    id: 'ferrari',
    name: 'Scuderia Ferrari HP',
    shortName: 'Ferrari',
    code: 'FER',
    base: 'Maranello, Italy',
    engineSupplier: 'Ferrari',
    primaryColor: '#d6001c',
    secondaryColor: '#141518',
    accentColor: '#fff200',
    conceptLabel: 'W14-based Concept Livery',
    isConceptLivery: true,
    description:
      'Maranello heritage crimson chassis accented with deep carbon-black wings and Modena yellow racing highlights.',
    modelSpec: {
      modelPath: '/models/car/mercedes-w14.glb',
      baseGeometry: 'Mercedes F1 W14 GLB',
      isConceptLivery: true,
      defaultShowDecals: false
    },
    defaultLivery: {
      presetId: 'ferrari',
      bodyColor: '#d6001c',
      noseColor: '#d6001c',
      frontWingColor: '#141518',
      rearWingColor: '#141518',
      sidepodsColor: '#b80018',
      engineCoverColor: '#d6001c',
      haloColor: '#141518',
      floorColor: '#0d0d0f',
      wheelRimColor: '#fff200',
      tireColor: '#121316',
      brakeColor: '#fff200',
      accentColor: '#fff200',
      paintFinish: 'gloss',
      stripeStyle: 'classic-stripes',
      driverNumber: 16,
      customName: 'SF-CONCEPT-16',
      showDecals: false,
      aeroConfig: {
        wingAngle: 'medium',
        sidepodStyle: 'downwash',
        wheelStyle: 'multi-spoke',
        floorVenturi: 'standard'
      }
    }
  },
  {
    id: 'mclaren',
    name: 'McLaren Formula 1 Team',
    shortName: 'McLaren',
    code: 'MCL',
    base: 'Woking, United Kingdom',
    engineSupplier: 'Mercedes-AMG',
    primaryColor: '#ff8000',
    secondaryColor: '#14161a',
    accentColor: '#00b8d9',
    conceptLabel: 'W14-based Concept Livery',
    isConceptLivery: true,
    description:
      'Woking championship contender pairing vibrant Papaya orange bodywork with dark carbon aero planes and electric blue trim.',
    modelSpec: {
      modelPath: '/models/car/mercedes-w14.glb',
      baseGeometry: 'Mercedes F1 W14 GLB',
      isConceptLivery: true,
      defaultShowDecals: false
    },
    defaultLivery: {
      presetId: 'mclaren',
      bodyColor: '#ff8000',
      noseColor: '#ff8000',
      frontWingColor: '#14161a',
      rearWingColor: '#14161a',
      sidepodsColor: '#df6b00',
      engineCoverColor: '#14161a',
      haloColor: '#00b8d9',
      floorColor: '#0d0d0f',
      wheelRimColor: '#ff8000',
      tireColor: '#121316',
      brakeColor: '#ff8000',
      accentColor: '#00b8d9',
      paintFinish: 'matte',
      stripeStyle: 'modern-split',
      driverNumber: 4,
      customName: 'MCL-CONCEPT-04',
      showDecals: false,
      aeroConfig: {
        wingAngle: 'medium',
        sidepodStyle: 'undercut',
        wheelStyle: '5-spoke',
        floorVenturi: 'ground-effect-max'
      }
    }
  },
  {
    id: 'redbull',
    name: 'Oracle Red Bull Racing',
    shortName: 'Red Bull Racing',
    code: 'RBR',
    base: 'Milton Keynes, United Kingdom',
    engineSupplier: 'Red Bull Ford Powertrains',
    primaryColor: '#10223d',
    secondaryColor: '#ea1d2d',
    accentColor: '#fcd800',
    conceptLabel: 'W14-based Concept Livery',
    isConceptLivery: true,
    description:
      'Milton Keynes high-downforce aesthetic featuring satin midnight navy bodywork with bold crimson wings and championship yellow wheel rims.',
    modelSpec: {
      modelPath: '/models/car/mercedes-w14.glb',
      baseGeometry: 'Mercedes F1 W14 GLB',
      isConceptLivery: true,
      defaultShowDecals: false
    },
    defaultLivery: {
      presetId: 'redbull',
      bodyColor: '#10223d',
      noseColor: '#10223d',
      frontWingColor: '#ea1d2d',
      rearWingColor: '#ea1d2d',
      sidepodsColor: '#0a172a',
      engineCoverColor: '#10223d',
      haloColor: '#ea1d2d',
      floorColor: '#0d0d0f',
      wheelRimColor: '#fcd800',
      tireColor: '#121316',
      brakeColor: '#ea1d2d',
      accentColor: '#fcd800',
      paintFinish: 'matte',
      stripeStyle: 'bull-horns',
      driverNumber: 1,
      customName: 'RBR-CONCEPT-01',
      showDecals: false,
      aeroConfig: {
        wingAngle: 'high',
        sidepodStyle: 'undercut',
        wheelStyle: 'aero-covers',
        floorVenturi: 'ground-effect-max'
      }
    }
  },
  {
    id: 'astonmartin',
    name: 'Aston Martin Aramco F1 Team',
    shortName: 'Aston Martin',
    code: 'AMR',
    base: 'Silverstone, United Kingdom',
    engineSupplier: 'Honda',
    primaryColor: '#00594f',
    secondaryColor: '#003e37',
    accentColor: '#c7e600',
    conceptLabel: 'W14-based Concept Livery',
    isConceptLivery: true,
    description:
      'Silverstone works outfit combining metallic British Racing Green bodywork with high-visibility lime aerodynamic accents.',
    modelSpec: {
      modelPath: '/models/car/mercedes-w14.glb',
      baseGeometry: 'Mercedes F1 W14 GLB',
      isConceptLivery: true,
      defaultShowDecals: false
    },
    defaultLivery: {
      presetId: 'astonmartin',
      bodyColor: '#00594f',
      noseColor: '#00473f',
      frontWingColor: '#c7e600',
      rearWingColor: '#003e37',
      sidepodsColor: '#00473f',
      engineCoverColor: '#00594f',
      haloColor: '#c7e600',
      floorColor: '#0d0d0f',
      wheelRimColor: '#c7e600',
      tireColor: '#121316',
      brakeColor: '#c7e600',
      accentColor: '#c7e600',
      paintFinish: 'metallic',
      stripeStyle: 'modern-split',
      driverNumber: 14,
      customName: 'AMR-CONCEPT-14',
      showDecals: false,
      aeroConfig: {
        wingAngle: 'high',
        sidepodStyle: 'undercut',
        wheelStyle: 'multi-spoke',
        floorVenturi: 'ground-effect-max'
      }
    }
  },
  {
    id: 'williams',
    name: 'Williams Racing',
    shortName: 'Williams',
    code: 'WIL',
    base: 'Grove, United Kingdom',
    engineSupplier: 'Mercedes-AMG',
    primaryColor: '#041e42',
    secondaryColor: '#005aff',
    accentColor: '#00e5ff',
    conceptLabel: 'W14-based Concept Livery',
    isConceptLivery: true,
    description:
      'Historic Grove constructor blending deep royal navy carbon surfaces with vivid electric blue wings and ice-cyan aero highlights.',
    modelSpec: {
      modelPath: '/models/car/mercedes-w14.glb',
      baseGeometry: 'Mercedes F1 W14 GLB',
      isConceptLivery: true,
      defaultShowDecals: false
    },
    defaultLivery: {
      presetId: 'williams',
      bodyColor: '#004fe8',
      noseColor: '#041e42',
      frontWingColor: '#00e5ff',
      rearWingColor: '#041e42',
      sidepodsColor: '#041e42',
      engineCoverColor: '#004fe8',
      haloColor: '#00e5ff',
      floorColor: '#0d0d0f',
      wheelRimColor: '#e2e8f0',
      tireColor: '#121316',
      brakeColor: '#00e5ff',
      accentColor: '#00e5ff',
      paintFinish: 'gloss',
      stripeStyle: 'arrows',
      driverNumber: 23,
      customName: 'WIL-CONCEPT-23',
      showDecals: false,
      aeroConfig: {
        wingAngle: 'low',
        sidepodStyle: 'downwash',
        wheelStyle: 'multi-spoke',
        floorVenturi: 'standard'
      }
    }
  }
];

export function getTeamCarById(teamId) {
  if (!teamId) return null;
  return TEAM_CAR_CATALOG.find((team) => team.id === teamId) || null;
}

/**
 * Resolves a team ID cleanly for both explicit Phase 8 team builds and legacy
 * saved builds that only stored a `presetId` or lacked `teamId`.
 */
export function inferTeamIdFromConfig(carConfig) {
  if (!carConfig) return 'mercedes';
  if (carConfig.teamId && getTeamCarById(carConfig.teamId)) {
    return carConfig.teamId;
  }
  if (carConfig.presetId && getTeamCarById(carConfig.presetId)) {
    return carConfig.presetId;
  }
  return 'mercedes';
}

/**
 * Builds a complete CarStudio configuration object for a selected team while
 * preserving explicit metadata needed by My Garage and future per-team GLBs.
 */
export function buildCarConfigForTeam(team, currentConfig = {}) {
  if (!team) return { ...currentConfig };
  return {
    ...currentConfig,
    ...team.defaultLivery,
    aeroConfig: { ...(team.defaultLivery?.aeroConfig || {}) },
    teamId: team.id,
    teamName: team.shortName,
    isConceptLivery: team.isConceptLivery,
    conceptLabel: team.conceptLabel,
    teamModelPath: team.modelSpec?.modelPath || '/models/car/mercedes-w14.glb',
    name: `${team.shortName} ${team.isConceptLivery ? 'Concept Livery' : 'W14 Spec'}`
  };
}
