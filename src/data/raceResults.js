// Verified official race results for completed rounds in bundled dataset.
// If a round does not exist in this map, race results are officially "Awaiting official results".
export const VERIFIED_RACE_RESULTS = {
  'round-1-sakhir': {
    round: 1,
    raceName: 'Bahrain Grand Prix 2026',
    winnerId: 'verstappen',
    secondId: 'norris',
    thirdId: 'leclerc',
    poleSitterId: 'verstappen',
    fastestLapId: 'norris',
    verifiedDate: '2026-03-01',
    officialNotes: 'Verified FIA race classification following 57 laps at Sakhir.'
  },
  'round-2-jeddah': {
    round: 2,
    raceName: 'Saudi Arabian Grand Prix 2026',
    winnerId: 'norris',
    secondId: 'piastri',
    thirdId: 'verstappen',
    poleSitterId: 'norris',
    fastestLapId: 'piastri',
    verifiedDate: '2026-03-08',
    officialNotes: 'Verified FIA race classification following 50 laps at Jeddah Corniche.'
  }
};

export const getVerifiedResult = (roundId) => {
  return VERIFIED_RACE_RESULTS[roundId] || null;
};
