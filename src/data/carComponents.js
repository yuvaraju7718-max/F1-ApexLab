/**
 * Engineering catalog & 3D mesh-mapping metadata for Interactive Car Component Explorer.
 * Node and mesh names map directly to the prepared Mercedes F1 W14 GLB scene graph.
 */

export const F1_CAR_COMPONENTS = [
  {
    id: 'frontWing',
    name: 'Front Wing',
    code: 'FW-AERO',
    category: 'Aerodynamics',
    purpose: 'Generates primary front-axle aerodynamic downforce and sets airflow direction around the rest of the car.',
    howItWorks: 'Multiple carbon-fibre cambered planes create a pressure differential underneath the wing while shaped endplates push turbulent air outward around the front tyres (outwash).',
    importance: 'Controls front-end turn-in bite and overall aerodynamic balance; even minor endplate damage costs lap time and causes mid-corner understeer.',
    specs: [
      { label: 'Aero Load Share', value: '~25–30% Total Downforce' },
      { label: 'Cascade Elements', value: 'Up to 4 Flaps' },
      { label: 'Material', value: 'Prepreg Carbon Composite' }
    ],
    modelNote: 'Mapped to W14 GLB node Cube.006 (mainplane, flaps, and endplates form one combined wing assembly) plus front-wing sponsor decals.',
    cameraOffset: [1.35, 0.78, 2.35]
  },
  {
    id: 'rearWing',
    name: 'Rear Wing',
    code: 'RW-DRS',
    category: 'Aerodynamics',
    purpose: 'Generates high-speed rear downforce for traction and houses the Drag Reduction System (DRS) overtaking flap.',
    howItWorks: 'Steep upper planes pull air upward behind the diffuser, energizing underfloor suction. When DRS opens, the top flap flattens to stall drag on straights.',
    importance: 'Balances front-wing grip during high-speed braking and fast corners while providing top-speed overtaking capability on straights.',
    specs: [
      { label: 'DRS Boost', value: '+12–18 km/h Top Speed' },
      { label: 'Lower Element', value: 'Twin Beam Wing' },
      { label: 'Mount', value: 'Single Swan-Neck Pylon' }
    ],
    modelNote: 'Mapped to W14 GLB rear wing assembly (Cube.015), central DRS pylon (Cube.017), and lower beam/support struts (Cube.018, Cube.019, Cylinder.005).',
    cameraOffset: [1.75, 0.95, -2.35]
  },
  {
    id: 'wheelFL',
    name: 'Front Left Wheel',
    code: 'WHL-FL',
    category: 'Running Gear',
    purpose: 'Transmits steering forces, braking torque, and vertical suspension loads cleanly into the track surface.',
    howItWorks: 'An 18-inch forged magnesium rim wrapped in low-profile slick rubber works with an enclosed aero wheel cover to reduce turbulent wake.',
    importance: 'In clockwise circuits with heavy right-hand braking zones, the front-left carries peak lateral load and thermal graining risk.',
    specs: [
      { label: 'Rim Diameter', value: '18 Inches (457 mm)' },
      { label: 'Front Width', value: '305 mm Nominal' },
      { label: 'Operating Window', value: '95–110 °C Core' }
    ],
    modelNote: 'Mapped independently to W14 GLB node FL and its attached Pirelli sidewall decals; rotates independently without affecting other wheels.',
    cameraOffset: [1.35, 0.42, 0.95]
  },
  {
    id: 'wheelFR',
    name: 'Front Right Wheel',
    code: 'WHL-FR',
    category: 'Running Gear',
    purpose: 'Delivers front-right steering authority, trail-braking stability, and aero wake management.',
    howItWorks: 'Identical 18-inch tire and wheel cover assembly mounted to carbon double-wishbone suspension and internal brake cooling ducts.',
    importance: 'Balanced front tire temperatures between left and right corners prevent front lockups into tight chicanes and hairpins.',
    specs: [
      { label: 'Rim Diameter', value: '18 Inches (457 mm)' },
      { label: 'Front Width', value: '305 mm Nominal' },
      { label: 'Spec Cover', value: 'Mandatory Aero Disc' }
    ],
    modelNote: 'Mapped independently to W14 GLB node FR and its attached Pirelli sidewall decals.',
    cameraOffset: [-1.35, 0.42, 0.95]
  },
  {
    id: 'wheelRL',
    name: 'Rear Left Wheel',
    code: 'WHL-RL',
    category: 'Running Gear',
    purpose: 'Delivers massive longitudinal traction from the hybrid power unit and lateral stability through fast sweeps.',
    howItWorks: 'Significantly wider 405 mm rear tire construction increases the contact patch to put over 1,000 hp onto the asphalt under acceleration.',
    importance: 'Rear-tire degradation dictates race pit-stop strategy—overheating the rear-left causes snap oversteer on corner exit.',
    specs: [
      { label: 'Rim Diameter', value: '18 Inches (457 mm)' },
      { label: 'Rear Width', value: '405 mm Nominal' },
      { label: 'Peak Load', value: 'Hybrid Power Traction' }
    ],
    modelNote: 'Mapped independently to W14 GLB node rear left and its attached Pirelli sidewall decals.',
    cameraOffset: [1.4, 0.44, -0.95]
  },
  {
    id: 'wheelRR',
    name: 'Rear Right Wheel',
    code: 'WHL-RR',
    category: 'Running Gear',
    purpose: 'Transfers V6 turbo-hybrid drive torque while anchoring rear-right grip in long loaded corners.',
    howItWorks: 'Works in tandem with the rear differential and pushrod/pullrod suspension to keep the floor diffuser seal consistent under squat.',
    importance: 'Protecting the rear-right tire shoulder is critical at counter-clockwise or high-speed sweepers such as Silverstone and Suzuka.',
    specs: [
      { label: 'Rim Diameter', value: '18 Inches (457 mm)' },
      { label: 'Rear Width', value: '405 mm Nominal' },
      { label: 'Retention', value: 'Single Center-Lock Nut' }
    ],
    modelNote: 'Mapped independently to W14 GLB node rear right and its attached Pirelli sidewall decals.',
    cameraOffset: [-1.4, 0.44, -0.95]
  },
  {
    id: 'halo',
    name: 'Halo',
    code: 'SEC-HALO',
    category: 'Safety Structure',
    purpose: 'Protects the driver’s head from flying debris, barrier impacts, and car-on-car collisions.',
    howItWorks: 'A Grade-5 titanium wishbone bolted at three points to the monocoque survival cell, wrapped in an aerodynamic carbon fairing.',
    importance: 'Mandatory FIA safety device engineered to withstand over 125 kN (roughly 12 tonnes) of static vertical and lateral crash load.',
    specs: [
      { label: 'Core Material', value: 'Grade-5 Titanium' },
      { label: 'Static Load Spec', value: '> 125 kN FIA Test' },
      { label: 'Structure Weight', value: '~7 kg Core Frame' }
    ],
    modelNote: 'Mapped directly to dedicated W14 GLB mesh Cube.005.',
    cameraOffset: [1.15, 0.9, 1.05]
  },
  {
    id: 'engineCover',
    name: 'Engine Cover',
    code: 'PU-CLAD',
    category: 'Power & Cooling',
    purpose: 'Tightly packages the 1.6L V6 turbo-hybrid power unit, MGU-H/K cooling, airbox intake, and central shark fin.',
    howItWorks: 'Scoops overhead high-energy air into the engine plenum and ERS coolers while smoothing airflow toward the beam and rear wing.',
    importance: 'Slimmer bodywork reduces drag and frees clean airflow to the rear wing, balanced carefully against power-unit cooling louvers.',
    specs: [
      { label: 'Power Unit', value: '1.6L V6 Turbo Hybrid' },
      { label: 'Top Feature', value: 'Roll-Hoop Airbox + T-Cam' },
      { label: 'Rear Extension', value: 'Yaw-Stabilizing Shark Fin' }
    ],
    modelNote: 'Mapped directly to W14 GLB mesh Cube.008 (including airbox, roll hoop, T-cam, and shark fin) plus engine-cover sponsor decals.',
    cameraOffset: [1.85, 0.85, -0.55]
  },
  {
    id: 'sidepods',
    name: 'Sidepods',
    code: 'AERO-POD',
    category: 'Aerodynamics & Cooling',
    purpose: 'Feed pressurized cooling air to power-unit radiators while guiding exterior airflow onto the rear diffuser and floor edge.',
    howItWorks: 'Deep lower undercuts and downwash ramps accelerate clean air cleanly along the Coke-bottle region, sealing floor ground effect.',
    importance: 'Sidepod geometry defines modern F1 car efficiency—W14 blends a sculptural downwash flank with cooling efficiency.',
    specs: [
      { label: 'Design Concept', value: 'Undercut Downwash' },
      { label: 'Internal Role', value: 'Radiator & Intercooler Ducts' },
      { label: 'Rear Exit', value: 'Coke-Bottle Flow Channel' }
    ],
    modelNote: 'Mapped to W14 GLB node Cube.009 using isolated Sidepods_Body_Paint material (cleanly separated from front suspension wishbones).',
    cameraOffset: [2.25, 0.82, 0.45]
  },
  {
    id: 'noseChassis',
    name: 'Nose and Chassis',
    code: 'CELL-01',
    category: 'Survival Cell',
    purpose: 'Houses the driver cockpit, fuel cell, and front crash impact structure while connecting the front wing to the monocoque.',
    howItWorks: 'Carbon-honeycomb survival cell acts as a rigid structural backbone for front suspension mounts while the tapered nose guides air under the floor.',
    importance: 'The monocoque passes stringent FIA frontal and side intrusion crash tests while maintaining maximum torsional stiffness at minimal weight.',
    specs: [
      { label: 'Construction', value: 'Carbon / Nomex Honeycomb' },
      { label: 'Crash Role', value: 'Front Impact Attenuator' },
      { label: 'Fuel Cell', value: 'Integrated Kevlar Bladder' }
    ],
    modelNote: 'Limitation: In the W14 GLB, the nose cone and monocoque are merged in mesh Cube, so selecting either highlights the full central chassis unit.',
    cameraOffset: [2.05, 1.05, 2.05]
  }
];

export function getCarComponentById(id) {
  return F1_CAR_COMPONENTS.find((c) => c.id === id) || null;
}

const W14_NODE_MAP = {
  // Primary structural meshes
  'Cube.006': 'frontWing',
  'Cube.015': 'rearWing',
  'Cube.017': 'rearWing',
  'Cube.018': 'rearWing',
  'Cube.019': 'rearWing',
  'Cylinder.005': 'rearWing',
  'FL': 'wheelFL',
  'FR': 'wheelFR',
  'rear left': 'wheelRL',
  'rear right': 'wheelRR',
  'Cube.005': 'halo',
  'Cube.008': 'engineCover',
  'Cube.009': 'sidepods',
  'Cube': 'noseChassis',

  // Wheel sidewall Pirelli decals
  'pirelli.001': 'wheelFL',
  'pirelli.003': 'wheelFL',
  'pirelli.005': 'wheelFR',
  'pirelli.006': 'wheelFR',
  'pirelli.002': 'wheelRL',
  'pirelli.004': 'wheelRL',
  'pirelli.007': 'wheelRR',
  'pirelli.008': 'wheelRR',

  // Wing, sidepod, engine cover & nose decals
  'iwc_sponsor (1)': 'frontWing',
  'iwc_sponsor (1).001': 'frontWing',
  'teamviewer.002': 'frontWing',
  'teamviewer.003': 'frontWing',
  'petronas_png.002': 'rearWing',
  'sndg_bw (1)': 'rearWing',
  'sndg_bw (1).001': 'rearWing',
  'petronas_png': 'sidepods',
  'petronas_png.001': 'sidepods',
  'teamviewer': 'sidepods',
  'teamviewer.001': 'sidepods',
  'INEOS (1)': 'engineCover',
  'INEOS (1).001': 'engineCover',
  'amd_png': 'engineCover',
  'amd_png.001': 'engineCover',
  '44_lewis.001': 'engineCover',
  '44_lewis.002': 'engineCover',
  'crowdstrike.001': 'engineCover',
  'crowdstrike.002': 'engineCover',
  'Mercedes-Logo.001': 'engineCover',
  '44_lewis': 'noseChassis',
  'amg logo': 'noseChassis',
  'amg logo.001': 'noseChassis',
  'Mercedes-Logo': 'noseChassis',
  'petronas_logo': 'noseChassis',
  'stynium': 'noseChassis',
  'crowdstrike': 'noseChassis',
  'akkodis': 'noseChassis',
  'pirelli': 'noseChassis',
  'teamviewer.004': 'noseChassis',
  'teamviewer.005': 'noseChassis'
};

export function resolveW14ComponentId(nodeName) {
  if (!nodeName) return null;
  return W14_NODE_MAP[nodeName] || null;
}
