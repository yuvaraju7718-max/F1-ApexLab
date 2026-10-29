import { storageService } from './storageService';
import { calculateSeasonStats } from './predictionService';

export const evaluateAchievements = () => {
  const cars = storageService.getSavedCars();
  const helmets = storageService.getSavedHelmets();
  const predictions = storageService.getPredictions();
  const quizScores = storageService.get('quizScores', {});
  const exploredCircuits = storageService.get('exploredCircuits', []);
  const stats = calculateSeasonStats(predictions);

  const newlyUnlocked = [];

  const check = (id, condition) => {
    if (condition) {
      const res = storageService.unlockAchievement(id);
      if (res.newlyUnlocked) {
        newlyUnlocked.push(id);
      }
    }
  };

  // 1. Car Studio
  check('first_custom_car', cars.length > 0);

  // 2. Helmet Designer
  check('first_helmet', helmets.length > 0);

  // 3. First Prediction
  check('first_prediction', Object.keys(predictions).length > 0);

  // 4. First Correct Winner
  check('first_correct_winner', stats.correctWinnersCount >= 1);

  // 5. Perfect Podium
  check('perfect_podium', stats.perfectPodiumsCount >= 1);

  // 6. Three race streak
  check('three_race_streak', stats.longestStreak >= 3);

  // 7. TrackMaster (Passed 2+ quizzes with 100%)
  const fullScoreQuizzes = Object.values(quizScores).filter(s => s >= 100).length;
  check('circuit_expert', fullScoreQuizzes >= 2);

  // 8. All circuits explored (at least 5 circuits explored)
  check('all_circuits_explored', exploredCircuits.length >= 6);

  // 9. Season strategist (> 50 total points)
  check('season_strategist', stats.totalPoints >= 50);

  return newlyUnlocked;
};
