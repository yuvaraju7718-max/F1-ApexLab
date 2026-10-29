import { VERIFIED_RACE_RESULTS } from '../data/raceResults.js';

/**
 * Calculates official prediction score for a given prediction against verified race results.
 * Follows exact ApexLab scoring specification.
 */
export const calculatePredictionScore = (prediction, raceResult) => {
  if (!raceResult) {
    return {
      status: 'awaiting_results',
      totalPoints: 0,
      breakdown: {
        winnerPoints: 0,
        secondPoints: 0,
        thirdPoints: 0,
        misplacedPoints: 0,
        polePoints: 0,
        fastestLapPoints: 0
      },
      details: 'Awaiting official results'
    };
  }

  let totalPoints = 0;
  const breakdown = {
    winnerPoints: 0,
    secondPoints: 0,
    thirdPoints: 0,
    misplacedPoints: 0,
    polePoints: 0,
    fastestLapPoints: 0
  };

  const actualPodium = [raceResult.winnerId, raceResult.secondId, raceResult.thirdId];
  const exactMatchedDrivers = new Set();

  // 1. Exact Winner (25 pts)
  if (prediction.winnerId && prediction.winnerId === raceResult.winnerId) {
    breakdown.winnerPoints = 25;
    totalPoints += 25;
    exactMatchedDrivers.add(prediction.winnerId);
  }

  // 2. Exact Second (15 pts)
  if (prediction.secondId && prediction.secondId === raceResult.secondId) {
    breakdown.secondPoints = 15;
    totalPoints += 15;
    exactMatchedDrivers.add(prediction.secondId);
  }

  // 3. Exact Third (10 pts)
  if (prediction.thirdId && prediction.thirdId === raceResult.thirdId) {
    breakdown.thirdPoints = 10;
    totalPoints += 10;
    exactMatchedDrivers.add(prediction.thirdId);
  }

  // 4. Misplaced Podium Drivers (5 pts each)
  // "Avoid awarding both the exact-position points and the misplaced-podium points for the same driver."
  const predictedPodium = [prediction.winnerId, prediction.secondId, prediction.thirdId].filter(Boolean);

  predictedPodium.forEach(driverId => {
    // If not already matched for exact position, but exists in actual podium
    if (!exactMatchedDrivers.has(driverId) && actualPodium.includes(driverId)) {
      breakdown.misplacedPoints += 5;
      totalPoints += 5;
    }
  });

  // 5. Pole Position (10 pts)
  if (prediction.poleSitterId && prediction.poleSitterId === raceResult.poleSitterId) {
    breakdown.polePoints = 10;
    totalPoints += 10;
  }

  // 6. Fastest Lap (10 pts)
  if (prediction.fastestLapId && prediction.fastestLapId === raceResult.fastestLapId) {
    breakdown.fastestLapPoints = 10;
    totalPoints += 10;
  }

  return {
    status: 'scored',
    totalPoints,
    breakdown,
    details: `Scored ${totalPoints} PTS`
  };
};

/**
 * Calculates overall user season statistics across all predictions.
 */
export const calculateSeasonStats = (predictionsMap) => {
  let totalPoints = 0;
  let scoredRacesCount = 0;
  let correctWinnersCount = 0;
  let perfectPodiumsCount = 0;
  let bestRaceScore = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const rounds = Object.keys(predictionsMap);

  rounds.forEach(roundId => {
    const pred = predictionsMap[roundId];
    const actual = VERIFIED_RACE_RESULTS[roundId];

    if (actual) {
      scoredRacesCount++;
      const scoreResult = calculatePredictionScore(pred, actual);
      totalPoints += scoreResult.totalPoints;

      if (scoreResult.totalPoints > bestRaceScore) {
        bestRaceScore = scoreResult.totalPoints;
      }

      if (pred.winnerId === actual.winnerId) {
        correctWinnersCount++;
      }

      if (
        pred.winnerId === actual.winnerId &&
        pred.secondId === actual.secondId &&
        pred.thirdId === actual.thirdId
      ) {
        perfectPodiumsCount++;
      }

      if (scoreResult.totalPoints > 0) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    }
  });

  currentStreak = tempStreak;
  const winAccuracy = scoredRacesCount > 0 ? Math.round((correctWinnersCount / scoredRacesCount) * 100) : 0;

  return {
    totalPoints,
    scoredRacesCount,
    correctWinnersCount,
    winAccuracy,
    perfectPodiumsCount,
    bestRaceScore,
    currentStreak,
    longestStreak
  };
};
