/**
 * F1 Tech Lab — Verified Technical Specifications & Engineering Reference Data.
 *
 * Reference Scope:
 * Specifications distinguish clearly between:
 *  - Regulation Limit (FIA Formula 1 Technical Regulations, W14 / 2023 ground-effect era)
 *  - Confirmed Spec (publicly documented W14 / FIA standard hardware)
 *  - Approximate Reference (public motorsport engineering order-of-magnitude figures)
 *  - Engineering Concept (functional explanation without fabricated team telemetry)
 *
 * Primary Public Sources:
 *  - FIA Formula 1 Technical Regulations (2023 / 2022–2025 Ground-Effect Generation)
 *  - Mercedes-AMG PETRONAS Formula One Team W14 E Performance public overview
 *  - Pirelli Motorsport Formula 1 18-Inch Tyre Technical Guide
 */

export const TECH_CATEGORIES = [
  {
    id: 'power-unit',
    code: 'PU-16V6',
    title: 'Power Unit',
    shortTitle: 'Power Unit',
    summary: '1.6L V6 turbo-hybrid architecture combining combustion efficiency with dual MGU energy recovery (W14 / 2023-era regulations).',
    eraLabel: 'W14 / 2023 FIA PU Regulations',
    explorerLinks: [
      { componentId: 'engineCover', label: 'Engine Cover & Airbox' },
      { componentId: 'sidepods', label: 'Sidepod Cooling' }
    ],
    metrics: [
      { label: 'Engine Displacement', value: '1.6 Litres (V6)', status: 'Confirmed Spec' },
      { label: 'Max RPM Cap', value: '15,000 RPM', status: 'Regulation Limit' },
      { label: 'MGU-K Max Power', value: '120 kW (~161 hp)', status: 'Regulation Limit' },
      { label: 'Battery Mass Window', value: '20 – 25 kg', status: 'Regulation Limit' }
    ],
    subsystems: [
      {
        id: 'ice',
        name: '1.6L V6 Internal Combustion Engine',
        tag: 'ICE',
        status: 'Regulation Limit',
        role: 'Primary mechanical propulsion via four-stroke 90-degree V6 direct-injection combustion.',
        detail: 'Restricted by FIA rules to 1,600 cc displacement, 6 cylinders in a 90° V-angle, and a maximum fuel mass flow rate of 100 kg/h above 10,500 RPM. Thermal efficiency in modern F1 ICEs exceeds 50% (Approximate Reference).',
        facts: ['90° V6 configuration', 'Max 100 kg/h fuel flow', 'Direct high-pressure injection']
      },
      {
        id: 'turbo',
        name: 'Single-Stage Turbocharger',
        tag: 'TC',
        status: 'Regulation Limit',
        role: 'Compresses intake air using exhaust gas energy before feeding the plenum.',
        detail: 'A single turbine and compressor sit on a shared shaft. Unlike road cars, modern F1 layouts commonly split the compressor (front) and turbine (rear) to improve packaging, cooling, and weight distribution.',
        facts: ['Single compressor & turbine', 'High boost pressure ratio', 'Coupled to MGU-H shaft']
      },
      {
        id: 'mgu-h',
        name: 'MGU-H (Thermal Energy Recovery)',
        tag: 'MGU-H',
        status: 'Regulation Limit',
        role: 'Harvests heat energy from exhaust gases and eliminates turbo lag (W14 / 2023 era).',
        detail: 'Linked directly to the turbocharger shaft, the Motor Generator Unit – Heat converts excess exhaust turbine energy into electricity or spins the compressor under off-throttle braking to keep boost instantaneous. (Note: MGU-H was active in the W14 / 2023–2025 era and is slated for removal under 2026 PU rules.)',
        facts: ['W14 / 2023-era specification', 'Unlimited harvest/deploy to ES', 'Anti-lag compressor assist']
      },
      {
        id: 'mgu-k',
        name: 'MGU-K (Kinetic Energy Recovery)',
        tag: 'MGU-K',
        status: 'Regulation Limit',
        role: 'Recovers kinetic energy under braking and delivers electric torque directly to the crankshaft.',
        detail: 'Operates up to 120 kW (~161 hp). Under W14 / 2023-era rules, harvest to the Energy Store is capped at 2 MJ per lap and deployment from the Energy Store to the MGU-K at 4 MJ per lap (unlimited direct transfer from MGU-H).',
        facts: ['120 kW peak electrical output', '2 MJ/lap harvest cap (ES)', '4 MJ/lap ES deployment cap']
      },
      {
        id: 'es',
        name: 'Energy Store (Battery Pack)',
        tag: 'ES',
        status: 'Regulation Limit',
        role: 'Stores high-voltage electrical energy harvested by the MGU-K and MGU-H.',
        detail: 'Packaged centrally inside the carbon survival cell beneath the fuel tank to keep center of gravity low and protected from impact. Battery cell mass is mandated between 20 kg and 25 kg.',
        facts: ['Lithium-ion high-voltage pack', '20–25 kg regulated weight', '4 MJ max delta per lap']
      }
    ]
  },
  {
    id: 'aerodynamics',
    code: 'AERO-GE',
    title: 'Aerodynamics',
    shortTitle: 'Aerodynamics',
    summary: 'Ground-effect Venturi floor generation balanced with front/rear wings and low-drag DRS overtaking.',
    eraLabel: '2022–2025 Ground-Effect Rules',
    explorerLinks: [
      { componentId: 'frontWing', label: 'Front Wing' },
      { componentId: 'sidepods', label: 'Sidepods' },
      { componentId: 'rearWing', label: 'Rear Wing & DRS' }
    ],
    metrics: [
      { label: 'Primary Downforce Source', value: 'Venturi Underfloor', status: 'Engineering Concept' },
      { label: 'Front Wing Planes', value: 'Up to 4 Elements', status: 'Regulation Limit' },
      { label: 'DRS Activation Gap', value: 'Up to 85 mm', status: 'Regulation Limit' },
      { label: 'Trailing Wake Focus', value: 'Clean Inwash / Outwash', status: 'Engineering Concept' }
    ],
    subsystems: [
      {
        id: 'front-wing',
        name: 'Front Wing & Endplates',
        tag: 'FRONT',
        status: 'Regulation Limit',
        role: 'Generates front-axle downforce and shapes clean airflow around the front tyres and into the floor.',
        detail: 'Features up to four cascade elements connected cleanly to sculpted endplates. Under ground-effect regulations, setting front flap angle trims mechanical turn-in grip versus rear stability.',
        facts: ['First surface hitting clean air', 'Manages front tyre wake', 'Up to 4 flap elements']
      },
      {
        id: 'venturi-floor',
        name: 'Ground Effect & Venturi Tunnels',
        tag: 'FLOOR',
        status: 'Engineering Concept',
        role: 'Accelerates airflow beneath the chassis to create high-efficiency suction with lower drag.',
        detail: 'Twin shaped underfloor Venturi channels narrow toward the throat and expand cleanly into the rear diffuser. Floor fences and edge wings help seal low-pressure air underneath from ambient outside pressure.',
        facts: ['Major share of car downforce', 'Produces lower drag than wings', 'Sensitive to ride-height changes']
      },
      {
        id: 'sidepods',
        name: 'Sidepods & Downwash Channels',
        tag: 'PODS',
        status: 'Engineering Concept',
        role: 'Cools radiators and guides energetic exterior air onto the floor edges and rear beam wing.',
        detail: 'Deep lower undercuts free space above the floor edge while sculpted upper downwash ramps drive fast air downward toward the coke-bottle region and diffuser exit.',
        facts: ['Feeds PU & gearbox cooling', 'Seals floor edge flow', 'Shapes rear beam energy']
      },
      {
        id: 'rear-wing',
        name: 'Rear Wing & Beam Wing',
        tag: 'REAR',
        status: 'Engineering Concept',
        role: 'Anchors rear-axle traction and works with the diffuser to extract underfloor airflow.',
        detail: 'Lower twin beam-wing planes sit directly above the diffuser exit, pumping low-pressure air upward while the main upper plane provides rear aerodynamic balance in high-speed corners.',
        facts: ['Works in series with diffuser', 'High downforce vs drag trade-off', 'Circuit-specific camber levels']
      },
      {
        id: 'drs',
        name: 'Drag Reduction System (DRS)',
        tag: 'DRS',
        status: 'Regulation Limit',
        role: 'Reduces aerodynamic drag on straights to assist overtaking within 1 second of a car ahead.',
        detail: 'A hydraulic actuator pivots the upper rear wing flap flat within a maximum 85 mm slot gap in designated DRS zones, stalling rear wing drag for straight-line speed gains.',
        facts: ['Up to 85 mm open slot gap', 'Driver-activated on straights', 'Closes automatically on braking']
      },
      {
        id: 'aero-balance',
        name: 'Downforce, Drag & Aero Balance',
        tag: 'BAL',
        status: 'Engineering Concept',
        role: 'Balances front-to-rear center of pressure against straight-line air resistance.',
        detail: 'Adding wing angle increases downforce (pushing tyres into the tarmac for cornering grip) at the cost of drag. Too much front aero bias causes oversteer; too much rear bias induces mid-corner understeer.',
        facts: ['Front/Rear center of pressure', 'Circuit setup compromise', 'Ride-height sensitivity']
      }
    ]
  },
  {
    id: 'tyres',
    code: 'TYRE-18',
    title: 'Tyres',
    shortTitle: 'Tyres',
    summary: 'Pirelli 18-inch slick and treaded compounds engineered for distinct thermal operating windows and race strategy.',
    eraLabel: 'Pirelli 18-Inch F1 Range',
    explorerLinks: [
      { componentId: 'wheelFL', label: 'Front Left Wheel' },
      { componentId: 'wheelRL', label: 'Rear Left Wheel' }
    ],
    metrics: [
      { label: 'Rim Diameter', value: '18 Inches (457 mm)', status: 'Confirmed Spec' },
      { label: 'Front Width', value: '305 mm Nominal', status: 'Confirmed Spec' },
      { label: 'Rear Width', value: '405 mm Nominal', status: 'Confirmed Spec' },
      { label: 'Compounds Per GP', value: '3 Dry + Inter + Wet', status: 'Regulation Limit' }
    ],
    compounds: [
      {
        id: 'soft',
        name: 'Soft Compound (Red)',
        type: 'Dry Slick',
        color: '#e10600',
        badgeText: 'SOFT',
        warmUp: 'Fastest Warm-Up',
        degradation: 'High Thermal Degradation',
        surface: 'Smooth Slick Rubber',
        description: 'Nominated from the softest end of Pirelli’s C-compound range for a given circuit. Delivers maximum peak mechanical adhesion quickly for qualifying laps and short opening/closing race stints, at the cost of faster thermal wear.',
        traits: ['Ideal for qualifying flying laps', 'Immediate launch & early stint grip', 'Sensitive to overheating in long corners']
      },
      {
        id: 'medium',
        name: 'Medium Compound (Yellow)',
        type: 'Dry Slick',
        color: '#ffd500',
        badgeText: 'MEDIUM',
        warmUp: 'Balanced Warm-Up',
        degradation: 'Moderate Degradation',
        surface: 'Smooth Slick Rubber',
        description: 'Versatile all-round slick bridging warm-up speed and stint endurance. Frequently forms the core race-stint tire in one-stop or two-stop Grand Prix strategies.',
        traits: ['Flexible stint length window', 'Balanced thermal stability', 'Strong compromise between pace and life']
      },
      {
        id: 'hard',
        name: 'Hard Compound (White)',
        type: 'Dry Slick',
        color: '#f1f5f9',
        badgeText: 'HARD',
        warmUp: 'Gradual Warm-Up',
        degradation: 'Lowest Thermal Wear',
        surface: 'Smooth Slick Rubber',
        description: 'Built for high lateral energy circuits and aggressive ambient/track temperatures. Takes longer to enter its optimal thermal window but resists graining and blistering over long race stints.',
        traits: ['Supports long single/two-stop stints', 'High resistance to abrasive asphalt', 'Requires careful out-lap preparation']
      },
      {
        id: 'intermediate',
        name: 'Intermediate (Green)',
        type: 'Damp / Light Rain',
        color: '#10b981',
        badgeText: 'INTER',
        warmUp: 'Rapid Wet Transition',
        degradation: 'High if Track Dries',
        surface: 'Shallow Tread Grooves',
        description: 'Engineered for damp asphalt without heavy standing water and crossover drying phases. Displaces approximately 30 litres of water per second per tyre at full speed (Approximate Reference).',
        traits: ['Crossover tyre between slicks and wets', 'Shredding risk on dry hot lines', 'Displaces ~30 L/s at high speed (Approx.)']
      },
      {
        id: 'wet',
        name: 'Full Wet (Blue)',
        type: 'Heavy Rain',
        color: '#3b82f6',
        badgeText: 'WET',
        warmUp: 'Tread Flex Heating',
        degradation: 'Overheats on Drying Track',
        surface: 'Deep Drainage Channels',
        description: 'Deep directional channels maintain contact patch pressure on flooded surfaces, dispersing up to ~85 litres per second per tyre at 300 km/h (Approximate Reference) to resist aquaplaning.',
        traits: ['Maximum standing-water evacuation', 'Prevents hydroplaning under heavy spray', 'Shifts quickly to Inter when line forms']
      }
    ],
    factors: [
      {
        title: 'Grip & Thermal Window',
        status: 'Engineering Concept',
        text: 'F1 rubber only produces peak chemical and viscoelastic friction inside a narrow temperature window. Below it, drivers suffer cold-tyre snapping; above it, surface rubber shears and grains.'
      },
      {
        title: 'Degradation Mechanics',
        status: 'Engineering Concept',
        text: 'Tyres lose pace through thermal degradation (heat cycles hardening or blistering the compound) and mechanical abrasion over rough tarmac and kerbs.'
      }
    ]
  },
  {
    id: 'dimensions',
    code: 'DIM-SPEC',
    title: 'Dimensions & Vehicle Specs',
    shortTitle: 'Dimensions & Specs',
    summary: 'Regulatory chassis envelope, minimum weight, wheel sizes, fuel allowances, and confirmed W14 / 2023-era hardware.',
    eraLabel: 'W14 / 2023 FIA Technical Regulations',
    explorerLinks: [
      { componentId: 'noseChassis', label: 'Nose & Survival Cell' },
      { componentId: 'halo', label: 'Titanium Halo' }
    ],
    metrics: [
      { label: 'Max Overall Width', value: '2,000 mm', status: 'Regulation Limit' },
      { label: 'Minimum Weight', value: '798 kg', status: 'Regulation Limit' },
      { label: 'Max Wheelbase', value: '3,600 mm', status: 'Regulation Limit' },
      { label: 'Gearbox Configuration', value: '8 Fwd + 1 Rev', status: 'Confirmed Spec' }
    ],
    specRows: [
      {
        parameter: 'Overall Car Width',
        value: '2,000 mm max',
        status: 'Regulation Limit',
        notes: 'Maximum legal chassis and bodywork width across the car (FIA Technical Regulations Art. 3.2).'
      },
      {
        parameter: 'Minimum Car Weight',
        value: '798 kg',
        status: 'Regulation Limit',
        notes: 'Minimum total mass including driver in full race gear and dry tyres, measured without fuel (2023 FIA limit).'
      },
      {
        parameter: 'Wheelbase Envelope',
        value: '3,600 mm maximum',
        status: 'Regulation Limit',
        notes: '2022–2025 FIA cap on front-to-rear axle centerline distance. Exact Mercedes W14 wheelbase is not publicly verified.'
      },
      {
        parameter: 'Wheel Rim Diameter',
        value: '18 inches (457 mm)',
        status: 'Confirmed Spec',
        notes: 'Standardized forged magnesium wheels with mandatory aerodynamic wheel covers.'
      },
      {
        parameter: 'Overall Tyre Diameter & Widths',
        value: '720 mm Ø | 305 mm F / 405 mm R',
        status: 'Confirmed Spec',
        notes: 'Pirelli P Zero 18-inch outer tyre profile regulated uniformly across all teams.'
      },
      {
        parameter: 'Race Fuel Allowance',
        value: '110 kg max | 100 kg/h flow',
        status: 'Regulation Limit',
        notes: 'Maximum fuel permitted from lights out to flag; mass flow capped at 100 kg/h above 10,500 RPM.'
      },
      {
        parameter: 'Transmission Speeds',
        value: '8 Forward + 1 Reverse',
        status: 'Confirmed Spec',
        notes: 'Semi-automatic seamless-shift sequential gearbox using a homologated 8-ratio cassette inside a carbon casing.'
      },
      {
        parameter: 'Survival Cell & Halo',
        value: 'Carbon Monocoque + Grade-5 Ti Halo',
        status: 'Confirmed Spec',
        notes: 'Honeycomb composite chassis housing the fuel bladder and cockpit impact structure with >125 kN static-tested Halo.'
      }
    ]
  },
  {
    id: 'brakes-transmission',
    code: 'BRK-DRV',
    title: 'Brakes & Transmission',
    shortTitle: 'Brakes & Drivetrain',
    summary: 'Carbon-carbon deceleration, electronic rear brake-by-wire, MGU-K regeneration, and 8-speed drivetrain.',
    eraLabel: 'W14 / 2023 Mechanical Systems',
    explorerLinks: [
      { componentId: 'wheelFL', label: 'Front Braking Corner' },
      { componentId: 'wheelRR', label: 'Rear Drivetrain Corner' }
    ],
    metrics: [
      { label: 'Disc Material', value: 'Carbon-Carbon', status: 'Confirmed Spec' },
      { label: 'Rear Control', value: 'Brake-by-Wire', status: 'Regulation Limit' },
      { label: 'Gearbox Ratios', value: '8 Forward + 1 Rev', status: 'Regulation Limit' },
      { label: 'Max Front Disc Ø', value: '328 mm', status: 'Regulation Limit' }
    ],
    subsystems: [
      {
        id: 'front-brakes',
        name: 'Carbon-Carbon Front Braking System',
        tag: 'FRT-BRK',
        status: 'Regulation Limit',
        role: 'Handles the majority of peak kinetic stopping energy cleanly without thermal fade.',
        detail: 'Pure hydraulic calipers clamp carbon-carbon discs (up to 328 mm diameter under 18-inch wheel rules) drilled with hundreds of internal cooling holes, reaching glowing operating temperatures above 800 °C under heavy braking (Approximate Reference).',
        facts: ['Pure hydraulic front circuit', 'Carbon-carbon pads & rotors', 'Coated brake ducts manage rim heat']
      },
      {
        id: 'bbw-rear',
        name: 'Rear Brake-by-Wire & MGU-K Regen',
        tag: 'BBW',
        status: 'Engineering Concept',
        role: 'Blends hydraulic rear braking with variable MGU-K harvesting torque dynamically.',
        detail: 'Because the MGU-K applies variable drag torque while harvesting braking energy, an electronic Brake-by-Wire controller modulates rear hydraulic pressure millisecond-by-millisecond so the driver experiences consistent pedal feel and brake bias.',
        facts: ['Compensates for MGU-K harvesting', 'Driver-adjustable brake migration', 'Prevents rear-axle lockups']
      },
      {
        id: 'gearbox',
        name: 'Eight-Speed Seamless Gearbox & Reverse',
        tag: 'GBX',
        status: 'Confirmed Spec',
        role: 'Delivers near-zero torque interruption shifts plus mandatory reverse gear.',
        detail: 'A lightweight carbon-fibre composite casing houses 8 forward gear ratios and 1 reverse gear, serving doubly as the mounting carrier for the rear suspension wishbones and rear impact structure.',
        facts: ['Carbon structural housing', 'Seamless paddle upshifts/downshifts', 'Single reverse gear for recovery']
      },
      {
        id: 'differential',
        name: 'Electronic Limited-Slip Differential',
        tag: 'DIFF',
        status: 'Engineering Concept',
        role: 'Controls torque split between rear-left and rear-right driveshafts across every corner phase.',
        detail: 'Drivers tune corner-entry, mid-corner apex, and corner-exit diff locking from the steering wheel to balance entry stability against exit traction and rear-tyre wear.',
        facts: ['Corner-phase lock mapping', 'Reduces inside wheelspin on exit', 'Tunable via steering wheel dials']
      }
    ]
  }
];

export const TECHNICAL_SOURCES = [
  'FIA 2023 Formula 1 Technical Regulations (Power Unit, Aerodynamic Envelope, Weight & Fuel Rules)',
  'Mercedes-AMG PETRONAS F1 Team — W14 E Performance Official Public Technical Overview',
  'Pirelli Motorsport — Formula 1 18-Inch Tyre Compound & Wet-Weather Reference Guide'
];

export function getTechCategoryById(id) {
  return TECH_CATEGORIES.find((cat) => cat.id === id) || TECH_CATEGORIES[0];
}
