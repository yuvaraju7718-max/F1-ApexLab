export const RACE_CALENDAR = [
  {
    round: 1,
    id: 'round-1-sakhir',
    circuitId: 'sakhir',
    name: 'Gulf Air Bahrain Grand Prix 2026',
    date: '2026-03-01T15:00:00Z',
    deadline: '2026-03-01T13:00:00Z',
    status: 'completed', // completed, open, locked, upcoming
    hasVerifiedResults: true
  },
  {
    round: 2,
    id: 'round-2-jeddah',
    circuitId: 'jeddah',
    name: 'STC Saudi Arabian Grand Prix 2026',
    date: '2026-03-08T17:00:00Z',
    deadline: '2026-03-08T15:00:00Z',
    status: 'completed',
    hasVerifiedResults: true
  },
  {
    round: 3,
    id: 'round-3-melbourne',
    circuitId: 'melbourne',
    name: 'Rolex Australian Grand Prix 2026',
    date: '2026-03-22T04:00:00Z',
    deadline: '2026-03-22T02:00:00Z',
    status: 'open',
    hasVerifiedResults: false
  },
  {
    round: 4,
    id: 'round-4-suzuka',
    circuitId: 'suzuka',
    name: 'Lenovo Japanese Grand Prix 2026',
    date: '2026-04-05T05:00:00Z',
    deadline: '2026-04-05T03:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  },
  {
    round: 8,
    id: 'round-8-monaco',
    circuitId: 'monaco',
    name: 'Grand Prix de Monaco 2026',
    date: '2026-05-24T13:00:00Z',
    deadline: '2026-05-24T11:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  },
  {
    round: 12,
    id: 'round-12-silverstone',
    circuitId: 'silverstone',
    name: 'Qatar Airways British Grand Prix 2026',
    date: '2026-07-05T14:00:00Z',
    deadline: '2026-07-05T12:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  },
  {
    round: 13,
    id: 'round-13-spa',
    circuitId: 'spa',
    name: 'Moët & Chandon Belgian Grand Prix 2026',
    date: '2026-07-26T13:00:00Z',
    deadline: '2026-07-26T11:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  },
  {
    round: 16,
    id: 'round-16-monza',
    circuitId: 'monza',
    name: 'Pirelli Gran Premio d\'Italia 2026',
    date: '2026-09-06T13:00:00Z',
    deadline: '2026-09-06T11:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  },
  {
    round: 18,
    id: 'round-18-singapore',
    circuitId: 'singapore',
    name: 'Singapore Airlines Singapore Grand Prix 2026',
    date: '2026-10-04T12:00:00Z',
    deadline: '2026-10-04T10:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  },
  {
    round: 22,
    id: 'round-22-lasvegas',
    circuitId: 'lasvegas',
    name: 'Heineken Silver Las Vegas Grand Prix 2026',
    date: '2026-11-21T06:00:00Z',
    deadline: '2026-11-21T04:00:00Z',
    status: 'upcoming',
    hasVerifiedResults: false
  }
];

export const getNextRace = () => {
  return RACE_CALENDAR.find(r => r.status === 'open') || RACE_CALENDAR.find(r => r.status === 'upcoming') || RACE_CALENDAR[0];
};
