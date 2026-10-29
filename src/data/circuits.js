export const CIRCUITS = [
  {
    id: 'sakhir',
    round: 1,
    name: 'Bahrain International Circuit',
    grandPrixName: 'Bahrain Grand Prix',
    country: 'Bahrain',
    location: 'Sakhir',
    flag: '🇧🇭',
    circuitLengthKm: 5.412,
    laps: 57,
    raceDistanceKm: 308.238,
    corners: 15,
    raceDirection: 'Clockwise',
    drsZones: 3,
    lapRecord: { time: '1:31.447', driver: 'Pedro de la Rosa', year: 2005 },
    eventDates: 'Feb 27 - Mar 01, 2026',
    characteristics: 'High tire degradation, heavy braking into Turn 1 and Turn 10, abrasive asphalt, twilight-to-night race.',
    difficulty: 'High (8/10)',
    svgPath: 'M 100,280 L 100,100 Q 100,70 130,80 L 160,90 Q 180,95 190,80 L 210,50 Q 230,20 260,40 L 320,80 Q 340,95 330,120 L 300,160 Q 280,180 250,170 L 210,160 Q 190,150 170,180 L 180,240 Q 190,270 230,270 L 330,270 Q 360,270 370,300 L 380,340 Q 380,380 340,380 L 140,380 Q 100,380 100,340 Z',
    turns: [
      { number: 1, name: 'Michael Schumacher Turn', speed: 'Low', gear: 1, advice: 'Key overtaking zone; trail brake heavily downhill from 320 km/h.' },
      { number: 4, name: 'Turn 4 Crest', speed: 'Medium', gear: 3, advice: 'Easy to lock the front left tire on exit over the downhill kerb.' },
      { number: 10, name: 'Turn 10 Hairpin', speed: 'Low', gear: 2, advice: 'One of the hardest braking zones in F1, turning while loading the front axle.' },
      { number: 12, name: 'High-speed kink', speed: 'High', gear: 6, advice: 'High lateral G-forces testing aerodynamic stability.' }
    ],
    famousMoments: 'The "Duel in the Desert" between Hamilton and Rosberg in 2014; Leclerc maiden pole in 2019.',
    drivingGuide: 'Prioritize rear traction and straight-line efficiency. Manage thermal degradation through the demanding middle sector.',
    quiz: {
      question: 'Which corner in Bahrain is famous for off-camber lockups under braking?',
      options: ['Turn 10', 'Turn 1', 'Turn 4', 'Turn 14'],
      correctIndex: 0,
      explanation: 'Turn 10 features a blind downhill crest where drivers must brake while steering left, frequently provoking front-left wheel lockups.'
    },
    inspiredLivery: {
      presetId: 'redbull',
      name: 'Desert Mirage Dark Gold',
      primaryColor: '#1c1b22',
      accentColor: '#f59e0b',
      haloColor: '#d97706',
      liveryStyle: 'geometric'
    }
  },
  {
    id: 'jeddah',
    round: 2,
    name: 'Jeddah Corniche Circuit',
    grandPrixName: 'Saudi Arabian Grand Prix',
    country: 'Saudi Arabia',
    location: 'Jeddah',
    flag: '🇸🇦',
    circuitLengthKm: 6.174,
    laps: 50,
    raceDistanceKm: 308.450,
    corners: 27,
    raceDirection: 'Anti-clockwise',
    drsZones: 3,
    lapRecord: { time: '1:30.734', driver: 'Lewis Hamilton', year: 2021 },
    eventDates: 'Mar 06 - Mar 08, 2026',
    characteristics: 'Fastest street circuit in history, blind high-speed esses, barriers inches away, 250+ km/h average lap speed.',
    difficulty: 'Extreme (10/10)',
    svgPath: 'M 120,380 L 120,80 Q 120,30 150,30 L 160,30 Q 180,30 180,80 L 170,140 Q 165,180 185,210 L 195,230 Q 215,260 200,290 L 180,340 Q 170,380 140,380 Z',
    turns: [
      { number: 1, name: 'Turn 1 Chicane', speed: 'Low', gear: 2, advice: 'Tight chicane opening the lap; tight kerbs.' },
      { number: 13, name: 'Banked Turn 13', speed: 'High', gear: 5, advice: '12-degree banked hairpin generating enormous vertical load.' },
      { number: 22, name: 'Blind S-bends', speed: 'Extreme', gear: 7, advice: 'Flat out at 280 km/h with zero run-off room.' }
    ],
    famousMoments: 'Verstappen qualifying wall-brush in 2021; Bearman scoring points on sudden Ferrari debut in 2024.',
    drivingGuide: 'Downforce must be balanced for ultra-high-speed stability while keeping drag low enough to defend down the long Red Sea straights.',
    quiz: {
      question: 'What is the banking angle of Turn 13 at the Jeddah Corniche Circuit?',
      options: ['12 degrees', '5 degrees', '18 degrees', '9 degrees'],
      correctIndex: 0,
      explanation: 'Turn 13 features a progressive 12-degree banking designed to maximize cornering speeds and multiple racing lines.'
    },
    inspiredLivery: {
      presetId: 'mercedes',
      name: 'Corniche Neon Pulse',
      primaryColor: '#0a1017',
      accentColor: '#00f2fe',
      haloColor: '#4facfe',
      liveryStyle: 'pulse'
    }
  },
  {
    id: 'melbourne',
    round: 3,
    name: 'Albert Park Circuit',
    grandPrixName: 'Australian Grand Prix',
    country: 'Australia',
    location: 'Melbourne',
    flag: '🇦🇺',
    circuitLengthKm: 5.278,
    laps: 58,
    raceDistanceKm: 306.124,
    corners: 14,
    raceDirection: 'Clockwise',
    drsZones: 4,
    lapRecord: { time: '1:19.813', driver: 'Charles Leclerc', year: 2024 },
    eventDates: 'Mar 20 - Mar 22, 2026',
    characteristics: 'High-speed parkland track, fast Turn 9-10 chicane, evolving grip throughout the weekend.',
    difficulty: 'Medium (7/10)',
    svgPath: 'M 140,340 L 120,200 Q 110,140 140,110 L 220,70 Q 270,50 310,80 L 330,120 Q 350,160 320,200 L 290,230 Q 280,250 300,280 L 330,320 Q 330,360 290,360 L 180,360 Z',
    turns: [
      { number: 1, name: 'Jones', speed: 'Medium', gear: 3, advice: 'Fast right-hander with bumpy entry over painted lines.' },
      { number: 9, name: 'Lakeside Chicane', speed: 'Extreme', gear: 7, advice: 'Taken at 250+ km/h; precision kerb clipping is essential.' },
      { number: 13, name: 'Ascari', speed: 'Medium', gear: 3, advice: 'Heavy braking zone into the stadium section.' }
    ],
    famousMoments: 'Carlos Sainz triumphant win just weeks after surgery in 2024; Mark Webber scoring points on Minardi debut in 2002.',
    drivingGuide: 'Flow is king in Melbourne. Setting up a responsive front-end for rapid direction changes through Turns 9 and 10 delivers lap time.',
    quiz: {
      question: 'How many DRS zones are typically implemented at Albert Park Circuit?',
      options: ['4 DRS zones', '2 DRS zones', '3 DRS zones', '1 DRS zone'],
      correctIndex: 0,
      explanation: 'Albert Park features four designated DRS zones around the lake to maximize slipstreaming and overtaking opportunities.'
    },
    inspiredLivery: {
      presetId: 'mclaren',
      name: 'Southern Cross Papaya',
      primaryColor: '#0f172a',
      accentColor: '#ff8000',
      haloColor: '#38bdf8',
      liveryStyle: 'stripes'
    }
  },
  {
    id: 'suzuka',
    round: 4,
    name: 'Suzuka International Racing Course',
    grandPrixName: 'Japanese Grand Prix',
    country: 'Japan',
    location: 'Suzuka',
    flag: '🇯🇵',
    circuitLengthKm: 5.807,
    laps: 53,
    raceDistanceKm: 307.471,
    corners: 18,
    raceDirection: 'Figure-8 (Both)',
    drsZones: 1,
    lapRecord: { time: '1:30.983', driver: 'Lewis Hamilton', year: 2019 },
    eventDates: 'Apr 03 - Apr 05, 2026',
    characteristics: 'Legendary figure-8 layout, Sector 1 Esses require sublime aerodynamic downforce and driver commitment, iconic 130R flat-out.',
    difficulty: 'Extreme (10/10)',
    svgPath: 'M 100,240 Q 100,160 140,120 L 190,140 Q 210,160 200,190 L 180,230 Q 170,270 210,290 L 260,310 Q 300,320 330,280 L 340,200 Q 340,150 280,130 L 220,110 Q 160,80 200,40 L 270,40 Q 320,40 350,90 L 370,170 Q 380,240 330,290 L 260,330 Q 180,360 130,320 Z',
    turns: [
      { number: 3, name: 'Sector 1 Esses', speed: 'High', gear: 5, advice: 'Rhythm is paramount; a mistimed input ruins the whole sequence.' },
      { number: 11, name: 'Hairpin', speed: 'Low', gear: 1, advice: 'Toughest traction zone following the uphill climb.' },
      { number: 15, name: '130R', speed: 'Extreme', gear: 8, advice: 'Flat out at 305 km/h, pulling upwards of 4.5G lateral force.' }
    ],
    famousMoments: 'Senna vs Prost title collisions in 1989 & 1990; Alonso legendary pass around Schumacher on the outside of 130R in 2005.',
    drivingGuide: 'Suzuka demands high aerodynamic downforce and absolute driver bravery. Total commitment in the Esses makes or breaks qualifying.',
    quiz: {
      question: 'What unique architectural feature characterizes the Suzuka circuit layout?',
      options: ['Figure-eight crossover bridge', 'All anti-clockwise corners', 'Longest pit lane in F1', 'Built entirely over water'],
      correctIndex: 0,
      explanation: 'Suzuka is the only figure-eight circuit on the Formula 1 calendar, with an overpass bridge connecting Sector 2 and Sector 3.'
    },
    inspiredLivery: {
      presetId: 'astonmartin',
      name: 'Suzuka Precision Cherry Blade',
      primaryColor: '#0a0d0c',
      accentColor: '#f43f5e',
      haloColor: '#ffffff',
      liveryStyle: 'katana'
    }
  },
  {
    id: 'monaco',
    round: 8,
    name: 'Circuit de Monaco',
    grandPrixName: 'Monaco Grand Prix',
    country: 'Monaco',
    location: 'Monte Carlo',
    flag: '🇲🇨',
    circuitLengthKm: 3.337,
    laps: 78,
    raceDistanceKm: 260.286,
    corners: 19,
    raceDirection: 'Clockwise',
    drsZones: 1,
    lapRecord: { time: '1:12.909', driver: 'Lewis Hamilton', year: 2021 },
    eventDates: 'May 22 - May 24, 2026',
    characteristics: 'The jewel of Formula 1. Zero margin for error, armco barriers touching mirrors, tightest hairpin in Grand Prix racing.',
    difficulty: 'Extreme (10/10)',
    svgPath: 'M 140,320 L 140,160 Q 140,120 180,110 L 220,100 Q 260,90 280,120 L 270,160 Q 260,190 230,190 L 190,190 Q 170,190 170,220 L 190,240 Q 230,240 270,260 L 330,270 Q 360,280 340,320 L 280,340 Q 230,350 180,330 Z',
    turns: [
      { number: 1, name: 'Sainte Dévote', speed: 'Low', gear: 2, advice: 'Tight right-hander uphill into Beau Rivage; watch for cold tyres.' },
      { number: 6, name: 'Grand Hotel Hairpin', speed: 'Ultra-low', gear: 1, advice: 'Slowest corner on the calendar at 45 km/h; maximum steering lock required.' },
      { number: 15, name: 'Swimming Pool Chicane', speed: 'High', gear: 5, advice: 'Dancing right-left between metal barriers with no sightline.' }
    ],
    famousMoments: 'Ayrton Senna dominating 6 Monaco GP victories; Charles Leclerc breaking the home curse to win in 2024.',
    drivingGuide: 'Maximum downforce, ultra-soft dampers to soak up bumps and kerbs, and total mental focus for 78 unrelenting laps.',
    quiz: {
      question: 'What is the slowest corner on the entire Formula 1 calendar?',
      options: ['Grand Hotel Hairpin (Monaco)', 'Turn 10 (Sakhir)', 'Turn 1 (Monza)', 'La Source (Spa)'],
      correctIndex: 0,
      explanation: 'The Grand Hotel Hairpin in Monaco is navigated at approximately 45-50 km/h and requires special steering rack modification.'
    },
    inspiredLivery: {
      presetId: 'ferrari',
      name: 'Monte Carlo Sovereign Gold',
      primaryColor: '#0a0a0b',
      accentColor: '#eab308',
      haloColor: '#ffffff',
      liveryStyle: 'luxury'
    }
  },
  {
    id: 'silverstone',
    round: 12,
    name: 'Silverstone Circuit',
    grandPrixName: 'British Grand Prix',
    country: 'Great Britain',
    location: 'Northamptonshire',
    flag: '🇬🇧',
    circuitLengthKm: 5.891,
    laps: 52,
    raceDistanceKm: 306.198,
    corners: 18,
    raceDirection: 'Clockwise',
    drsZones: 2,
    lapRecord: { time: '1:27.097', driver: 'Max Verstappen', year: 2020 },
    eventDates: 'Jul 03 - Jul 05, 2026',
    characteristics: 'The cradle of Formula 1. Maggotts-Becketts-Chapel complex delivers the highest lateral g-forces in modern racing.',
    difficulty: 'High (9/10)',
    svgPath: 'M 100,280 L 110,140 Q 120,80 180,80 L 240,80 Q 280,80 300,120 L 320,160 Q 340,190 320,220 L 290,240 Q 280,260 310,280 L 360,290 Q 390,300 370,340 L 320,360 Q 270,370 230,340 L 190,320 Q 150,300 110,320 Z',
    turns: [
      { number: 1, name: 'Abbey', speed: 'Extreme', gear: 7, advice: 'Taken flat-out or with a microscopic lift in qualifying.' },
      { number: 9, name: 'Copse', speed: 'Extreme', gear: 8, advice: 'Entered blind at 290 km/h; immense front-end grip required.' },
      { number: 11, name: 'Maggotts-Becketts Complex', speed: 'Extreme', gear: 7, advice: 'Highest lateral Gs in motorsport, swinging from +5G to -5G.' }
    ],
    famousMoments: 'Hamilton winning on three tyres in 2020; 2021 Copse showdown; Mansell taking Senna for a taxi ride in 1991.',
    drivingGuide: 'Aero efficiency and aerodynamic floor suction reign supreme. High front-axle grip is necessary to prevent washing out wide.',
    quiz: {
      question: 'Which iconic corner combination at Silverstone subjects drivers to over 5G of lateral force?',
      options: ['Maggotts-Becketts-Chapel', 'Luffield & Woodcote', 'Stowe & Club', 'Village & The Loop'],
      correctIndex: 0,
      explanation: 'The rapid directional transitions through Maggotts, Becketts, and Chapel generate upwards of 5.2G of sustained lateral load.'
    },
    inspiredLivery: {
      presetId: 'williams',
      name: 'Silverstone Royal Heritage',
      primaryColor: '#030d22',
      accentColor: '#38bdf8',
      haloColor: '#ef4444',
      liveryStyle: 'union-jack'
    }
  },
  {
    id: 'spa',
    round: 13,
    name: 'Circuit de Spa-Francorchamps',
    grandPrixName: 'Belgian Grand Prix',
    country: 'Belgium',
    location: 'Stavelot, Ardennes',
    flag: '🇧🇪',
    circuitLengthKm: 7.004,
    laps: 44,
    raceDistanceKm: 308.052,
    corners: 19,
    raceDirection: 'Clockwise',
    drsZones: 2,
    lapRecord: { time: '1:46.286', driver: 'Valtteri Bottas', year: 2018 },
    eventDates: 'Jul 24 - Jul 26, 2026',
    characteristics: 'Longest circuit in F1. Rollercoaster elevation through the Ardennes forest, microclimates with rain on one part and sun on another.',
    difficulty: 'Extreme (10/10)',
    svgPath: 'M 120,360 L 100,240 Q 90,160 140,120 L 220,100 Q 280,80 320,110 L 360,160 Q 380,210 350,260 L 320,300 Q 290,340 240,330 L 190,330 Q 150,330 140,360 Z',
    turns: [
      { number: 1, name: 'La Source', speed: 'Low', gear: 1, advice: 'Tight hairpin launching cars down towards Eau Rouge.' },
      { number: 3, name: 'Eau Rouge & Raidillon', speed: 'Extreme', gear: 8, advice: 'Compressing into the earth before launching up the 18% crest at 300+ km/h.' },
      { number: 10, name: 'Pouhon', speed: 'Extreme', gear: 6, advice: 'Double-apex downhill left-hander testing neck muscles.' },
      { number: 17, name: 'Blanchimont', speed: 'Extreme', gear: 8, advice: 'Flat out left kink leading into the Bus Stop chicane.' }
    ],
    famousMoments: 'Hakkinen double overtake on Schumacher and Zonta down the Kemmel Straight in 2000; Leclerc maiden win in 2019.',
    drivingGuide: 'Trimming wing angle yields crucial straight-line velocity down Kemmel Straight, but Sector 2 requires sufficient downforce.',
    quiz: {
      question: 'What is the elevation change from the lowest to the highest point at Spa-Francorchamps?',
      options: ['Approx 102 metres', 'Approx 35 metres', 'Approx 220 metres', 'Approx 60 metres'],
      correctIndex: 0,
      explanation: 'Spa features an extraordinary 102.2 metre elevation variation across its 7-kilometre Ardennes rollercoaster lap.'
    },
    inspiredLivery: {
      presetId: 'audi',
      name: 'Ardennes Titanium Ghost',
      primaryColor: '#121316',
      accentColor: '#dc2626',
      haloColor: '#94a3b8',
      liveryStyle: 'aero-stripes'
    }
  },
  {
    id: 'monza',
    round: 16,
    name: 'Autodromo Nazionale Monza',
    grandPrixName: 'Italian Grand Prix',
    country: 'Italy',
    location: 'Monza, Lombardy',
    flag: '🇮🇹',
    circuitLengthKm: 5.793,
    laps: 53,
    raceDistanceKm: 306.720,
    corners: 11,
    raceDirection: 'Clockwise',
    drsZones: 2,
    lapRecord: { time: '1:21.046', driver: 'Rubens Barrichello', year: 2004 },
    eventDates: 'Sep 04 - Sep 06, 2026',
    characteristics: 'The "Temple of Speed". Lowest downforce skinny rear wings, top speeds exceeding 355 km/h, immense slipstreaming.',
    difficulty: 'High (8/10)',
    svgPath: 'M 100,340 L 100,100 Q 100,50 140,50 L 260,50 Q 300,50 320,90 L 330,150 Q 340,210 320,260 L 310,310 Q 300,360 260,360 L 140,360 Z',
    turns: [
      { number: 1, name: 'Variante del Rettifilo', speed: 'Ultra-low', gear: 1, advice: 'Brake from 350 km/h down to 70 km/h; heavy kerb strikes.' },
      { number: 4, name: 'Variante della Roggia', speed: 'Low', gear: 2, advice: 'High risk of lockup after the Curva Grande sweep.' },
      { number: 8, name: 'Variante Ascari', speed: 'High', gear: 5, advice: 'Rapid direction flick demanding high vehicle agility.' },
      { number: 11, name: 'Curva Parabolica (Alboreto)', speed: 'High', gear: 5, advice: 'Long sweeping radius accelerating early onto the pit straight.' }
    ],
    famousMoments: 'Gasly sensational Monza victory in 2020; Leclerc Tifosi masterclasses in 2019 and 2024; Hamilton vs Verstappen sausage kerb crash in 2021.',
    drivingGuide: 'Shed every scrap of drag possible. Brakes and straight-line punch decide who climbs the iconic Monza podium.',
    quiz: {
      question: 'What is the historic nickname for the Autodromo Nazionale Monza?',
      options: ['The Temple of Speed', 'The Green Hell', 'The Cathedrals of Corners', 'The Thunderdome'],
      correctIndex: 0,
      explanation: 'Monza is revered universally as the "Temple of Speed" (Il Tempio della Velocità) due to having the highest average lap speeds in F1.'
    },
    inspiredLivery: {
      presetId: 'ferrari',
      name: 'Monza Corsa Velocity',
      primaryColor: '#c00',
      accentColor: '#facc15',
      haloColor: '#ffffff',
      liveryStyle: 'classic-tricolore'
    }
  },
  {
    id: 'singapore',
    round: 18,
    name: 'Marina Bay Street Circuit',
    grandPrixName: 'Singapore Grand Prix',
    country: 'Singapore',
    location: 'Marina Bay',
    flag: '🇸🇬',
    circuitLengthKm: 4.940,
    laps: 62,
    raceDistanceKm: 306.143,
    corners: 19,
    raceDirection: 'Anti-clockwise',
    drsZones: 4,
    lapRecord: { time: '1:34.486', driver: 'Daniel Ricciardo', year: 2024 },
    eventDates: 'Oct 02 - Oct 04, 2026',
    characteristics: 'Formula 1\'s original night race under thousands of floodlights. Grueling 30°C heat and 80% humidity, testing physical stamina to the limit.',
    difficulty: 'Extreme (10/10)',
    svgPath: 'M 130,340 L 110,220 Q 100,160 140,120 L 210,120 Q 250,120 280,150 L 320,180 Q 350,210 330,260 L 300,310 Q 270,350 220,350 L 160,350 Z',
    turns: [
      { number: 1, name: 'Sheares (Turns 1-2-3)', speed: 'Low', gear: 2, advice: 'Key overtaking zone under heavy braking from the start straight.' },
      { number: 7, name: 'Memorial Corner', speed: 'Low', gear: 2, advice: '90-degree left hander where drivers clip the inside wall.' },
      { number: 14, name: 'Turn 14 Anderson Bridge', speed: 'Medium', gear: 3, advice: 'Tight transition across historic stone arches.' }
    ],
    famousMoments: 'Carlos Sainz tactical DRS-train masterclass in 2023 to secure victory; Hamilton scintillating 2018 pole lap.',
    drivingGuide: 'Maximum downforce, endless corner transitions, and zero room to breathe. Hydration and concentration decide survival.',
    quiz: {
      question: 'What makes the Singapore Grand Prix the most physically demanding race on the F1 calendar?',
      options: ['Extreme heat and 80%+ tropical humidity over a two-hour race', 'The longest straight in the world', 'High altitude oxygen depletion', 'Freezing night temperatures'],
      correctIndex: 0,
      explanation: 'Drivers lose up to 3-4 kg of fluid weight during the Singapore Grand Prix due to 30°C cockpit ambient temperatures and tropical humidity.'
    },
    inspiredLivery: {
      presetId: 'mercedes',
      name: 'Marina Bay Cyber Neon',
      primaryColor: '#050811',
      accentColor: '#06b6d4',
      haloColor: '#a855f7',
      liveryStyle: 'cyberpunk'
    }
  },
  {
    id: 'lasvegas',
    round: 22,
    name: 'Las Vegas Strip Circuit',
    grandPrixName: 'Las Vegas Grand Prix',
    country: 'United States',
    location: 'Las Vegas, Nevada',
    flag: '🇺🇸',
    circuitLengthKm: 6.201,
    laps: 50,
    raceDistanceKm: 309.958,
    corners: 17,
    raceDirection: 'Anti-clockwise',
    drsZones: 2,
    lapRecord: { time: '1:35.490', driver: 'Oscar Piastri', year: 2023 },
    eventDates: 'Nov 19 - Nov 21, 2026',
    characteristics: 'High-speed blast past the world-famous Bellagio, Caesars Palace, and Sphere. Freezing cold night conditions making tyre warm-up tricky.',
    difficulty: 'High (8/10)',
    svgPath: 'M 110,340 L 110,140 Q 110,80 160,80 L 320,80 Q 360,80 360,120 L 360,260 Q 360,310 310,310 L 220,310 Q 190,310 180,340 Z',
    turns: [
      { number: 1, name: 'Turn 1 Hairpin', speed: 'Low', gear: 1, advice: 'Very slippery tarmac; easy to miss the apex.' },
      { number: 12, name: 'The Strip Straight (Turn 12)', speed: 'Extreme', gear: 8, advice: '1.9 km flat-out blast reaching 350 km/h past neon casinos.' },
      { number: 14, name: 'Planet Hollywood Chicane', speed: 'Low', gear: 2, advice: 'Heavy braking directly off the top-speed Strip straight.' }
    ],
    famousMoments: 'Leclerc last-lap overtake on Perez in 2023; Max Verstappen singing "Viva Las Vegas" over team radio.',
    drivingGuide: 'Low drag is essential for the giant straight. Finding front tyre temperature in 10°C desert air is the defining challenge.',
    quiz: {
      question: 'Approximately how long is the famous Las Vegas Strip straight section?',
      options: ['1.9 kilometres', '0.8 kilometres', '3.2 kilometres', '1.2 kilometres'],
      correctIndex: 0,
      explanation: 'The full-throttle blast down the iconic Las Vegas Boulevard (The Strip) measures approximately 1.9 km (1.2 miles).'
    },
    inspiredLivery: {
      presetId: 'cadillac',
      name: 'Vegas High Roller Obsidian',
      primaryColor: '#09090b',
      accentColor: '#e11d48',
      haloColor: '#f59e0b',
      liveryStyle: 'neon-diamonds'
    }
  }
];

export const getCircuitById = (id) => CIRCUITS.find(c => c.id === id) || CIRCUITS[0];
