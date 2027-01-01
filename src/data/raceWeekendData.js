/**
 * Fictional & Illustrative Formula 1 Race Weekend, Qualifying, Race Control,
 * Incident Response, and Classification Dataset.
 *
 * All drivers, teams, lap times, and race classifications below are completely
 * FICTIONAL / SIMULATED for educational exploration and do NOT represent real
 * F1 championship standings or live Grand Prix results.
 */

export const WEEKEND_SESSIONS = [
  {
    id: 'fp1',
    day: 'Friday',
    shortDay: 'FRI',
    name: 'Free Practice 1',
    code: 'FP1',
    status: 'Simulated Practice',
    duration: '60 Minutes',
    tone: 'cyan',
    purpose: 'Establish initial mechanical balance, verify aero correlation, and evaluate track grip.',
    highlights: [
      'Teams run aero rakes and flow-vis paint early to validate CFD predictions.',
      'Drivers learn updated track surface friction and kerb profiles.',
      'Baseline suspension ride heights and wing levels are benchmarked.'
    ]
  },
  {
    id: 'fp2',
    day: 'Friday',
    shortDay: 'FRI',
    name: 'Free Practice 2',
    code: 'FP2',
    status: 'Simulated Practice',
    duration: '60 Minutes',
    tone: 'cyan',
    purpose: 'Representative low-fuel qualifying sims and high-fuel long-run race tyre checks.',
    highlights: [
      'Often held in conditions closer to Sunday race temperatures.',
      'Soft-tyre push laps preview single-lap qualifying balance.',
      'High-fuel stints reveal thermal tyre degradation ahead of strategy calls.'
    ]
  },
  {
    id: 'fp3',
    day: 'Saturday',
    shortDay: 'SAT',
    name: 'Free Practice 3',
    code: 'FP3',
    status: 'Final Tuning',
    duration: '60 Minutes',
    tone: 'amber',
    purpose: 'Final setup adjustments and qualifying preparation before Parc Fermé locks specifications.',
    highlights: [
      'Engineers fine-tune front wing angle, diff maps, and brake balance.',
      'Final qualifying rehearsals ensure out-lap tyre prep hits peak window.',
      'Once Qualifying starts, major suspension and aero changes are restricted.'
    ]
  },
  {
    id: 'quali',
    day: 'Saturday',
    shortDay: 'SAT',
    name: 'Qualifying (Q1 / Q2 / Q3)',
    code: 'QUALI',
    status: 'Knockout Grid Session',
    duration: '18 / 15 / 12 Minutes',
    tone: 'red',
    purpose: 'Three-stage knockout competition determining the Sunday Grand Prix starting grid.',
    highlights: [
      'Q1 (18m): All 20 cars run; slowest 5 are eliminated in P16–P20.',
      'Q2 (15m): Remaining 15 fight for Top 10; P11–P15 are eliminated.',
      'Q3 (12m): Final 10 battle for Pole Position (P1) and Front Row grid slots.'
    ]
  },
  {
    id: 'race',
    day: 'Sunday',
    shortDay: 'SUN',
    name: 'Grand Prix Race',
    code: 'RACE',
    status: 'Championship Points',
    duration: '~305 km (2h Max Active)',
    tone: 'emerald',
    purpose: 'Full Grand Prix distance combining pit strategy, overtakes, and Race Control management.',
    highlights: [
      'Standard dry-race rules require at least two different dry tyre compounds.',
      'Top 10 classified finishers earn championship points (25 down to 1).',
      'FIA Race Control oversees flags, penalties, VSC, and Safety Car interventions.'
    ]
  }
];

const FICTIONAL_ENTRIES = [
  { id: 'd1', name: 'Alex Mercer', team: 'ApexGP Works', color: '#00d2be', q1: '1:25.180', q2: '1:24.610', q3: '1:24.095' },
  { id: 'd2', name: 'Elena Vance', team: 'Zenith Racing', color: '#e10600', q1: '1:25.310', q2: '1:24.695', q3: '1:24.182' },
  { id: 'd3', name: 'Lucas Kova', team: 'Nordik F1', color: '#ff8000', q1: '1:25.245', q2: '1:24.740', q3: '1:24.260' },
  { id: 'd4', name: 'Marco Bellini', team: 'Veloce Corse', color: '#d6001c', q1: '1:25.490', q2: '1:24.815', q3: '1:24.390' },
  { id: 'd5', name: 'Kenji Sato', team: 'Kurogane GP', color: '#38bdf8', q1: '1:25.540', q2: '1:24.920', q3: '1:24.485' },
  { id: 'd6', name: 'Liam Byrne', team: 'Caledonia Motor', color: '#10b981', q1: '1:25.605', q2: '1:24.990', q3: '1:24.590' },
  { id: 'd7', name: 'Sofia Lindqvist', team: 'Nordik F1', color: '#ff8000', q1: '1:25.720', q2: '1:25.060', q3: '1:24.715' },
  { id: 'd8', name: 'Daniel Ortiz', team: 'ApexGP Works', color: '#00d2be', q1: '1:25.680', q2: '1:25.115', q3: '1:24.840' },
  { id: 'd9', name: 'Noah Sterling', team: 'Albion Works', color: '#6366f1', q1: '1:25.840', q2: '1:25.190', q3: '1:24.960' },
  { id: 'd10', name: 'Hugo Laurent', team: 'Veloce Corse', color: '#d6001c', q1: '1:25.910', q2: '1:25.275', q3: '1:25.110' },
  { id: 'd11', name: 'Mateo Silva', team: 'Solstice GP', color: '#f59e0b', q1: '1:25.980', q2: '1:25.410', q3: null },
  { id: 'd12', name: 'Tariq Haddad', team: 'Zenith Racing', color: '#e10600', q1: '1:26.040', q2: '1:25.520', q3: null },
  { id: 'd13', name: 'Jonas Weber', team: 'Rheinland F1', color: '#94a3b8', q1: '1:26.115', q2: '1:25.640', q3: null },
  { id: 'd14', name: 'Oliver Hayes', team: 'Caledonia Motor', color: '#10b981', q1: '1:26.190', q2: '1:25.785', q3: null },
  { id: 'd15', name: 'Niko Koskinen', team: 'Kurogane GP', color: '#38bdf8', q1: '1:26.250', q2: '1:25.930', q3: null },
  { id: 'd16', name: 'Sander Bakker', team: 'Rheinland F1', color: '#94a3b8', q1: '1:26.410', q2: null, q3: null },
  { id: 'd17', name: 'Evan Moreau', team: 'Solstice GP', color: '#f59e0b', q1: '1:26.585', q2: null, q3: null },
  { id: 'd18', name: 'Gabriel Costa', team: 'Albion Works', color: '#6366f1', q1: '1:26.740', q2: null, q3: null },
  { id: 'd19', name: 'Samir Patel', team: 'Valiant Racing', color: '#ec4899', q1: '1:26.920', q2: null, q3: null },
  { id: 'd20', name: 'Leo Lindholm', team: 'Valiant Racing', color: '#ec4899', q1: '1:27.145', q2: null, q3: null }
];

function timeToSec(str) {
  if (!str) return Infinity;
  const [m, s] = str.split(':');
  return Number(m) * 60 + Number(s);
}

export const QUALIFYING_STAGES = [
  {
    id: 'Q1',
    name: 'Q1 Qualifying',
    duration: '18 Minutes',
    advancingCount: 15,
    description: 'All 20 fictional drivers set flying laps; the top 15 progress to Q2 while P16–P20 are eliminated.',
    rows: [...FICTIONAL_ENTRIES]
      .sort((a, b) => timeToSec(a.q1) - timeToSec(b.q1))
      .map((d, idx, arr) => {
        const leaderSec = timeToSec(arr[0].q1);
        const gap = timeToSec(d.q1) - leaderSec;
        return {
          ...d,
          pos: idx + 1,
          lapTime: d.q1,
          gap: idx === 0 ? 'LEADER' : `+${gap.toFixed(3)}s`,
          status: idx < 15 ? 'PROGRESSED' : 'ELIMINATED (Q1)'
        };
      })
  },
  {
    id: 'Q2',
    name: 'Q2 Qualifying',
    duration: '15 Minutes',
    advancingCount: 10,
    description: '15 advancing drivers reset lap times and compete for the Top 10 Shootout; P11–P15 are eliminated.',
    rows: FICTIONAL_ENTRIES.filter((d) => d.q2 !== null)
      .sort((a, b) => timeToSec(a.q2) - timeToSec(b.q2))
      .map((d, idx, arr) => {
        const leaderSec = timeToSec(arr[0].q2);
        const gap = timeToSec(d.q2) - leaderSec;
        return {
          ...d,
          pos: idx + 1,
          lapTime: d.q2,
          gap: idx === 0 ? 'LEADER' : `+${gap.toFixed(3)}s`,
          status: idx < 10 ? 'ADVANCES TO Q3' : 'ELIMINATED (Q2)'
        };
      })
  },
  {
    id: 'Q3',
    name: 'Q3 Top-10 Shootout',
    duration: '12 Minutes',
    advancingCount: 10,
    description: 'Final 10 contenders push at peak ERS/fuel trim to lock in Pole Position (P1) and rows 1–5 for Sunday.',
    rows: FICTIONAL_ENTRIES.filter((d) => d.q3 !== null)
      .sort((a, b) => timeToSec(a.q3) - timeToSec(b.q3))
      .map((d, idx, arr) => {
        const leaderSec = timeToSec(arr[0].q3);
        const gap = timeToSec(d.q3) - leaderSec;
        return {
          ...d,
          pos: idx + 1,
          lapTime: d.q3,
          gap: idx === 0 ? 'POLE POSITION' : `+${gap.toFixed(3)}s`,
          status: idx === 0 ? 'P1 POLE' : `GRID P${idx + 1}`
        };
      })
  }
];

export const TOP_10_STARTING_GRID = QUALIFYING_STAGES[2].rows;

export const RACE_CONTROL_FLAGS = [
  {
    id: 'green',
    name: 'Green Flag',
    code: 'TRACK CLEAR',
    visual: 'solid',
    primaryColor: '#10b981',
    meaning: 'Indicates the track sector ahead is completely clear of hazards.',
    whenUsed: 'At the start of sessions, after exiting a yellow-flag zone, or when the Safety Car ends.',
    driverResponse: 'Resume full racing speed; overtaking and normal DRS (if enabled) are permitted.'
  },
  {
    id: 'yellow',
    name: 'Yellow Flag',
    code: 'SINGLE YELLOW',
    visual: 'solid',
    primaryColor: '#ffd500',
    meaning: 'Signals a hazard beside or near the track edge (such as a slow or off-line stopped car).',
    whenUsed: 'Deployed locally in the affected marshalling sector before a hazard.',
    driverResponse: 'No overtaking is permitted; drivers must lift modestly and prepare to avoid danger.'
  },
  {
    id: 'double-yellow',
    name: 'Double Yellow Flag',
    code: 'EXTREME HAZARD',
    visual: 'double',
    primaryColor: '#f59e0b',
    meaning: 'Serious hazard blocking part or all of the circuit, or marshals working actively on track.',
    whenUsed: 'Spun cars in dangerous positions, multi-car debris, or exposed track workers.',
    driverResponse: 'Overtaking strictly prohibited; reduce speed significantly and be prepared to stop immediately.'
  },
  {
    id: 'red',
    name: 'Red Flag',
    code: 'SESSION SUSPENDED',
    visual: 'solid',
    primaryColor: '#e10600',
    meaning: 'Immediately suspends the practice, qualifying session, or race for safety.',
    whenUsed: 'Barrier damage, severe multi-car collisions, blocked circuit, or unsafe torrential rain.',
    driverResponse: 'Abort flying laps immediately, strictly no overtaking, and return slowly to the pit lane.'
  },
  {
    id: 'blue',
    name: 'Blue Flag',
    code: 'YIELD TO FASTER CAR',
    visual: 'solid',
    primaryColor: '#3b82f6',
    meaning: 'Warns a driver that a faster car is approaching to overtake (or lap them in the race).',
    whenUsed: 'In practice/qualifying for cars on slow laps; in the race when a lapped car is within ~1.2s of a leader.',
    driverResponse: 'In the race, the lapped driver must yield cleanly at the earliest safe straight without blocking.'
  },
  {
    id: 'sc',
    name: 'Safety Car (SC)',
    code: 'SC DEPLOYED',
    visual: 'board',
    primaryColor: '#f59e0b',
    meaning: 'The official FIA Safety Car leads the field at controlled pace to neutralize racing.',
    whenUsed: 'When track recovery vehicles, barrier repairs, or heavy debris require compacting the pack safely.',
    driverResponse: 'Follow delta time to catch the SC queue, strictly zero overtaking, and await green restart.'
  },
  {
    id: 'vsc',
    name: 'Virtual Safety Car',
    code: 'VSC DELTA',
    visual: 'board',
    primaryColor: '#00d2be',
    meaning: 'Neutralizes gaps cleanly via steering-wheel delta targets without sending out the physical SC.',
    whenUsed: 'Localized car recovery near escape openings where full pack compression is unnecessary.',
    driverResponse: 'Stay positive to FIA mini-sector delta limits (~30–40% slower pace), no overtaking, hold gaps.'
  },
  {
    id: 'bw',
    name: 'Black and White Flag',
    code: 'SPORTSMANSHIP WARN',
    visual: 'split',
    primaryColor: '#e2e8f0',
    meaning: 'Official unsportsmanlike-conduct warning shown once to a specific car number.',
    whenUsed: 'Repeated track limits, weaving under braking, or borderline crowding off track.',
    driverResponse: 'Immediate correction required; a repeat offense normally triggers a formal time penalty.'
  },
  {
    id: 'chequered',
    name: 'Chequered Flag',
    code: 'SESSION END',
    visual: 'checkered',
    primaryColor: '#ffffff',
    meaning: 'Marks the official end of Free Practice, Qualifying, or the Grand Prix distance.',
    whenUsed: 'Displayed at the Start/Finish gantry once the race leader completes all scheduled laps or session clock expires.',
    driverResponse: 'Complete the cool-down lap safely at reduced speed and drive directly to Parc Fermé / pit lane.'
  }
];

export const RACE_INCIDENT_SCENARIOS = [
  {
    id: 'collision',
    title: 'On-Track Multi-Car Collision',
    category: 'Track Blockage & Safety',
    context: 'Two cars lock wheels at Turn 4 apex, leaving one stranded mid-corner with broken suspension and marshals waiting to clear.',
    options: [
      { id: 'blue', label: 'Show Blue Flag only' },
      { id: 'sc-red', label: 'Deploy Safety Car (or Red Flag if circuit blocked)' },
      { id: 'bw', label: 'Issue Black & White Warning' }
    ],
    correctId: 'sc-red',
    explanation:
      'Stranded cars and marshals entering a live corner require full field neutralization via Safety Car—or an immediate Red Flag suspension if the track cannot be passed safely.'
  },
  {
    id: 'debris',
    title: 'Carbon Debris on Racing Line',
    category: 'Surface Hazard',
    context: 'Sharp front-wing endplate shards lie directly across the braking approach into Turn 7.',
    options: [
      { id: 'vsc-sc', label: 'Double Yellow / VSC or SC so marshals can sweep clear' },
      { id: 'green', label: 'Show Green Flag because no car stopped' },
      { id: 'chequered', label: 'Wave Chequered Flag immediately' }
    ],
    correctId: 'vsc-sc',
    explanation:
      'Carbon shards can puncture high-load tyres at 300 km/h; VSC or Safety Car neutralizes speeds so marshals can safely sweep the racing line.'
  },
  {
    id: 'track-limits',
    title: 'Repeated Track Limits Violation',
    category: 'Sporting Infringement',
    context: 'Car #14 exceeds the white boundary line with all four wheels three times exiting the fast final corner.',
    options: [
      { id: 'red', label: 'Red Flag session suspension' },
      { id: 'bw', label: 'Delete lap times & show Black and White Flag warning (before 5s penalty)' },
      { id: 'blue', label: 'Flash Blue Flag for 3 laps' }
    ],
    correctId: 'bw',
    explanation:
      'Under FIA sporting guidelines, exceeding track limits deletes offending laps, followed by a Black & White Flag warning on the third strike and a 5-second time penalty on further breaches.'
  },
  {
    id: 'unsafe-release',
    title: 'Pit Lane Unsafe Release',
    category: 'Pit Lane Safety',
    context: 'A team mechanic releases their car from the pit box directly into the path of an oncoming car in the fast lane, forcing evasive braking.',
    options: [
      { id: 'stewards', label: 'Report to Stewards for Unsafe Release Penalty (5s/10s or fine)' },
      { id: 'yellow', label: 'Wave Yellow Flag down the main straight' },
      { id: 'green', label: 'Ignore unless tyres touched' }
    ],
    correctId: 'stewards',
    explanation:
      'Pit-lane personnel and speeds create acute danger; releasing a car into fast-lane traffic triggers an immediate Stewards investigation and time/team penalty.'
  },
  {
    id: 'yellow-overtake',
    title: 'Overtaking Under Yellow Flags',
    category: 'Safety Compliance',
    context: 'A driver executes an overtake past a slower rival inside Sector 2 while single or double yellow flags are visibly displayed.',
    options: [
      { id: 'penalty', label: 'Stewards Investigation & Time/Grid Penalty (must yield or face sanction)' },
      { id: 'vsc', label: 'Reward fastest sector purple indicator' },
      { id: 'bw', label: 'Show Green Flag' }
    ],
    correctId: 'penalty',
    explanation:
      'Overtaking under yellow flags directly compromises marshal and hazard safety; drivers must slow and hold position or receive steep Stewards time penalties.'
  },
  {
    id: 'sc-deploy',
    title: 'Barrier Impact Requiring Crane Recovery',
    category: 'Heavy Recovery',
    context: 'A car hits the Turn 9 TecPro barrier; recovery machinery must enter the runoff area while debris is cleared.',
    options: [
      { id: 'vsc', label: 'Single Yellow Flag only' },
      { id: 'sc', label: 'Deploy Physical Safety Car (SC) to bunch pack & protect window' },
      { id: 'blue', label: 'Deploy Blue Flags around Turn 9' }
    ],
    correctId: 'sc',
    explanation:
      'Whenever heavy recovery vehicles operate close to a live circuit, the physical Safety Car bundles cars tightly together behind it, guaranteeing large gap windows for safe trackside work.'
  },
  {
    id: 'vsc-deploy',
    title: 'Car Parked Cleanly Near Escape Opening',
    category: 'Localized Neutralization',
    context: 'A mechanical retirement stops safely two meters from an open marshal gate with zero barrier damage or debris.',
    options: [
      { id: 'red', label: 'Full Red Flag suspension' },
      { id: 'vsc', label: 'Deploy Virtual Safety Car (VSC) delta slowdown' },
      { id: 'green', label: 'Keep full racing speed' }
    ],
    correctId: 'vsc',
    explanation:
      'When a quick, clean push through an escape road is possible without crane equipment, VSC slows every car electronically via steering-wheel delta without erasing fair track gaps.'
  }
];

export const F1_POINTS_ALLOCATION = [
  { pos: 1, pts: 25 },
  { pos: 2, pts: 18 },
  { pos: 3, pts: 15 },
  { pos: 4, pts: 12 },
  { pos: 5, pts: 10 },
  { pos: 6, pts: 8 },
  { pos: 7, pts: 6 },
  { pos: 8, pts: 4 },
  { pos: 9, pts: 2 },
  { pos: 10, pts: 1 }
];

export const FICTIONAL_RACE_CLASSIFICATION = [
  { pos: 1, driver: 'Alex Mercer', team: 'ApexGP Works', laps: 58, timeOrGap: '1:28:14.420', points: 25 },
  { pos: 2, driver: 'Elena Vance', team: 'Zenith Racing', laps: 58, timeOrGap: '+4.812s', points: 18 },
  { pos: 3, driver: 'Lucas Kova', team: 'Nordik F1', laps: 58, timeOrGap: '+11.340s', points: 15 },
  { pos: 4, driver: 'Marco Bellini', team: 'Veloce Corse', laps: 58, timeOrGap: '+18.605s', points: 12 },
  { pos: 5, driver: 'Kenji Sato', team: 'Kurogane GP', laps: 58, timeOrGap: '+26.190s', points: 10 },
  { pos: 6, driver: 'Liam Byrne', team: 'Caledonia Motor', laps: 58, timeOrGap: '+34.880s', points: 8 },
  { pos: 7, driver: 'Sofia Lindqvist', team: 'Nordik F1', laps: 58, timeOrGap: '+41.215s', points: 6 },
  { pos: 8, driver: 'Daniel Ortiz', team: 'ApexGP Works', laps: 58, timeOrGap: '+49.740s', points: 4 },
  { pos: 9, driver: 'Mateo Silva', team: 'Solstice GP', laps: 58, timeOrGap: '+58.320s', points: 2 },
  { pos: 10, driver: 'Noah Sterling', team: 'Albion Works', laps: 58, timeOrGap: '+1:06.910s', points: 1 },
  { pos: 11, driver: 'Hugo Laurent', team: 'Veloce Corse', laps: 58, timeOrGap: '+1:12.405s', points: 0 },
  { pos: 12, driver: 'Tariq Haddad', team: 'Zenith Racing', laps: 57, timeOrGap: '+1 Lap', points: 0 },
  { pos: 13, driver: 'Jonas Weber', team: 'Rheinland F1', laps: 57, timeOrGap: '+1 Lap', points: 0 },
  { pos: 14, driver: 'Oliver Hayes', team: 'Caledonia Motor', laps: 57, timeOrGap: '+1 Lap', points: 0 },
  { pos: 15, driver: 'Sander Bakker', team: 'Rheinland F1', laps: 39, timeOrGap: 'DNF (Gearbox)', points: 0 }
];
