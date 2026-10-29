import { calculatePredictionScore } from '../src/services/predictionService.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`✓ ${message}`);
}

console.log('--- RUNNING APEXLAB PREDICTION SCORING ENGINE TESTS ---');

const verifiedRaceResult = {
  round: 1,
  raceName: 'Bahrain Grand Prix 2026',
  winnerId: 'verstappen',
  secondId: 'norris',
  thirdId: 'leclerc',
  poleSitterId: 'verstappen',
  fastestLapId: 'norris'
};

// Test 1: Flawless prediction (P1: 25, P2: 15, P3: 10, Pole: 10, Fastest Lap: 10 => 70 pts)
{
  const pred = {
    winnerId: 'verstappen',
    secondId: 'norris',
    thirdId: 'leclerc',
    poleSitterId: 'verstappen',
    fastestLapId: 'norris'
  };
  const res = calculatePredictionScore(pred, verifiedRaceResult);
  assert(res.totalPoints === 70, 'Flawless prediction scores exactly 70 points (25+15+10+10+10)');
  assert(res.breakdown.winnerPoints === 25, 'Winner points is 25');
  assert(res.breakdown.secondPoints === 15, 'Second place points is 15');
  assert(res.breakdown.thirdPoints === 10, 'Third place points is 10');
  assert(res.breakdown.polePoints === 10, 'Pole sitter points is 10');
  assert(res.breakdown.fastestLapPoints === 10, 'Fastest lap points is 10');
  assert(res.breakdown.misplacedPoints === 0, 'No misplaced points awarded when all exact');
}

// Test 2: Misplaced podium test (P1 predicted as norris, P2 as verstappen, P3 as hamilton)
// Actual: verstappen, norris, leclerc
// Norris: on podium (was 2nd, predicted 1st) => 5 pts misplaced
// Verstappen: on podium (was 1st, predicted 2nd) => 5 pts misplaced
// Hamilton: not on podium => 0 pts
// Pole: leclerc (actual verstappen) => 0 pts
// Fastest Lap: norris (actual norris) => 10 pts
// Total = 5 + 5 + 10 = 20 pts
{
  const pred = {
    winnerId: 'norris',
    secondId: 'verstappen',
    thirdId: 'hamilton',
    poleSitterId: 'leclerc',
    fastestLapId: 'norris'
  };
  const res = calculatePredictionScore(pred, verifiedRaceResult);
  assert(res.totalPoints === 20, 'Misplaced podium drivers score 5 pts each without double awarding');
  assert(res.breakdown.winnerPoints === 0, 'No exact winner points');
  assert(res.breakdown.misplacedPoints === 10, 'Two misplaced podium drivers score 10 pts');
}

// Test 3: No double-awarding exact position + misplaced for same driver
{
  const pred = {
    winnerId: 'verstappen', // exact (25 pts)
    secondId: 'hamilton',   // not on podium (0)
    thirdId: 'russell',     // not on podium (0)
    poleSitterId: 'russell',
    fastestLapId: 'russell'
  };
  const res = calculatePredictionScore(pred, verifiedRaceResult);
  assert(res.totalPoints === 25, 'Winner gets 25 pts and is not counted as misplaced');
  assert(res.breakdown.misplacedPoints === 0, 'Misplaced points is 0 for exact winner');
}

// Test 4: Missing / unverified race results must not award provisional points
{
  const pred = {
    winnerId: 'verstappen',
    secondId: 'norris',
    thirdId: 'leclerc'
  };
  const res = calculatePredictionScore(pred, null);
  assert(res.totalPoints === 0, 'Missing race result awards 0 points');
  assert(res.status === 'awaiting_results', 'Status is awaiting_results');
  assert(res.details === 'Awaiting official results', 'Displays "Awaiting official results"');
}

console.log('ALL PREDICTION SCORING UNIT TESTS PASSED SUCCESSFULLY! 🎉');
