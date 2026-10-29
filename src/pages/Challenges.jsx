import React, { useState } from 'react';
import { 
  Target, 
  Trophy, 
  Flame, 
  Calendar, 
  Check, 
  Clock, 
  AlertCircle, 
  HelpCircle, 
  ShieldCheck, 
  Sparkles,
  BarChart3,
  Award,
  ChevronDown
} from 'lucide-react';
import { RACE_CALENDAR } from '../data/raceCalendar';
import { VERIFIED_RACE_RESULTS } from '../data/raceResults';
import { CIRCUITS, getCircuitById } from '../data/circuits';
import { DRIVERS, getDriverById } from '../data/drivers';
import { storageService } from '../services/storageService';
import { calculatePredictionScore, calculateSeasonStats } from '../services/predictionService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';

export default function Challenges() {
  const [calendar] = useState(RACE_CALENDAR);
  const [selectedRoundId, setSelectedRoundId] = useState('round-3-melbourne'); // Round 3 is open
  const [predictions, setPredictions] = useState(storageService.getPredictions());

  // Form State for Active Prediction
  const currentSavedPrediction = predictions[selectedRoundId] || {};
  const [winnerId, setWinnerId] = useState(currentSavedPrediction.winnerId || 'norris');
  const [secondId, setSecondId] = useState(currentSavedPrediction.secondId || 'verstappen');
  const [thirdId, setThirdId] = useState(currentSavedPrediction.thirdId || 'leclerc');
  const [poleSitterId, setPoleSitterId] = useState(currentSavedPrediction.poleSitterId || 'norris');
  const [fastestLapId, setFastestLapId] = useState(currentSavedPrediction.fastestLapId || 'piastri');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  const selectedRace = calendar.find(r => r.id === selectedRoundId) || calendar[0];
  const selectedCircuit = getCircuitById(selectedRace.circuitId);
  const verifiedResult = VERIFIED_RACE_RESULTS[selectedRoundId];

  // Refresh form when round selection changes
  const handleSelectRound = (roundId) => {
    f1Audio.playClick();
    setSelectedRoundId(roundId);
    setValidationError('');
    const saved = predictions[roundId] || {};
    setWinnerId(saved.winnerId || 'norris');
    setSecondId(saved.secondId || 'verstappen');
    setThirdId(saved.thirdId || 'leclerc');
    setPoleSitterId(saved.poleSitterId || 'norris');
    setFastestLapId(saved.fastestLapId || 'piastri');
  };

  const handlePredictionSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    // Rule: Prevent the same driver from being selected for multiple podium positions
    if (winnerId === secondId || winnerId === thirdId || secondId === thirdId) {
      setValidationError('Each podium spot (P1, P2, P3) must feature a unique driver.');
      return;
    }

    f1Audio.playClick();

    const newPred = {
      winnerId,
      secondId,
      thirdId,
      poleSitterId,
      fastestLapId
    };

    const updated = storageService.savePrediction(selectedRoundId, newPred);
    setPredictions(updated);
    evaluateAchievements();

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#ef4444', '#10b981', '#f59e0b']
      });
    } catch {
      // safe fallback
    }

    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3000);
  };

  const stats = calculateSeasonStats(predictions);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-telemetry text-red-500 mb-1">
            <Target className="w-4 h-4" />
            <span>GRIDPREDICT • 2026 OFFICIAL CHALLENGE</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-racing font-black text-white tracking-wide">
            GRAND PRIX PREDICTION HUB
          </h1>
          <p className="text-xs text-gray-400">
            Lock in your podium, pole, and fastest lap forecasts. Earn points and climb the local paddock leaderboard.
          </p>
        </div>

        {/* Total Points Callout */}
        <div className="glass-panel px-5 py-3 rounded-2xl border border-yellow-500/30 flex items-center space-x-3 bg-yellow-500/5">
          <Trophy className="w-6 h-6 text-yellow-400" />
          <div>
            <div className="text-[10px] text-gray-400 font-telemetry">SEASON SCORE</div>
            <div className="text-xl font-racing font-bold text-yellow-400">{stats.totalPoints} PTS</div>
          </div>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-white/10">
          <div className="text-[11px] text-gray-500 font-telemetry">RACES SCORED</div>
          <div className="text-xl font-racing font-bold text-white mt-1">{stats.scoredRacesCount}</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/10">
          <div className="text-[11px] text-gray-500 font-telemetry">WINNER ACCURACY</div>
          <div className="text-xl font-racing font-bold text-emerald-400 mt-1">{stats.winAccuracy}%</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/10">
          <div className="text-[11px] text-gray-500 font-telemetry">PERFECT PODIUMS</div>
          <div className="text-xl font-racing font-bold text-amber-400 mt-1">{stats.perfectPodiumsCount}</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/10">
          <div className="text-[11px] text-gray-500 font-telemetry">CURRENT STREAK</div>
          <div className="text-xl font-racing font-bold text-red-400 mt-1">{stats.currentStreak} RACES</div>
        </div>
      </div>

      {/* Race Selector Strip */}
      <div>
        <label className="text-xs font-racing font-bold text-gray-400 uppercase tracking-wider block mb-3">
          Select Grand Prix Round
        </label>
        <div className="flex space-x-3 overflow-x-auto pb-2">
          {calendar.map((race) => {
            const isSelected = race.id === selectedRoundId;
            const isCompleted = race.status === 'completed';
            const isOpen = race.status === 'open';
            const hasUserPrediction = !!predictions[race.id];

            return (
              <button
                key={race.id}
                onClick={() => handleSelectRound(race.id)}
                className={`p-3.5 rounded-2xl text-left border min-w-[210px] shrink-0 transition-all ${
                  isSelected 
                    ? 'bg-gradient-to-br from-red-950/40 to-slate-900 border-red-500 text-white shadow-lg shadow-red-950/30' 
                    : 'bg-black/30 border-white/10 text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="font-mono font-bold text-red-500">R{race.round}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                    isCompleted ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                    isOpen ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse' :
                    'bg-white/10 text-gray-400'
                  }`}>
                    {race.status}
                  </span>
                </div>
                <div className="text-xs font-racing font-bold text-white line-clamp-1">{race.name}</div>
                <div className="text-[10px] text-gray-500 mt-1 flex items-center justify-between">
                  <span>{new Date(race.date).toLocaleDateString()}</span>
                  {hasUserPrediction && <span className="text-emerald-400 font-semibold">✓ Saved</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Prediction Interface & Round Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Prediction Submission Form (2 Cols) */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-racing font-bold text-white flex items-center space-x-2">
                <span>{selectedRace.name}</span>
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {selectedCircuit?.name} • Deadline: {new Date(selectedRace.deadline).toUTCString()}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
                selectedRace.status === 'open' 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                  : 'bg-white/10 text-gray-300'
              }`}>
                {selectedRace.status === 'open' ? 'Predictions Open' : selectedRace.status.toUpperCase()}
              </span>
            </div>
          </div>

          {validationError && (
            <div className="p-3 bg-red-950/40 border border-red-500/50 rounded-xl text-xs text-red-300 flex items-center space-x-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/50 rounded-xl text-xs text-emerald-300 flex items-center space-x-2 animate-fadeIn">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Prediction submitted and saved locally! Good luck on race day.</span>
            </div>
          )}

          <form onSubmit={handlePredictionSubmit} className="space-y-5">
            {/* Podium Picks (P1, P2, P3) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Winner (P1 - 25 pts) */}
              <div className="p-4 rounded-2xl bg-black/40 border border-yellow-500/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-racing font-bold text-yellow-400">
                  <span>P1 WINNER</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20">25 PTS</span>
                </div>
                <select
                  disabled={selectedRace.status === 'completed'}
                  value={winnerId}
                  onChange={(e) => setWinnerId(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs font-racing font-bold text-white focus:outline-none focus:border-yellow-500/50"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>
                <div className="text-[10px] text-gray-500">Pick top step of the podium</div>
              </div>

              {/* 2nd Place (15 pts) */}
              <div className="p-4 rounded-2xl bg-black/40 border border-slate-400/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-racing font-bold text-slate-300">
                  <span>P2 RUNNER-UP</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10">15 PTS</span>
                </div>
                <select
                  disabled={selectedRace.status === 'completed'}
                  value={secondId}
                  onChange={(e) => setSecondId(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs font-racing font-bold text-white focus:outline-none focus:border-slate-400/50"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>
                <div className="text-[10px] text-gray-500">Pick 2nd place finisher</div>
              </div>

              {/* 3rd Place (10 pts) */}
              <div className="p-4 rounded-2xl bg-black/40 border border-amber-700/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-racing font-bold text-amber-500">
                  <span>P3 PODIUM</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20">10 PTS</span>
                </div>
                <select
                  disabled={selectedRace.status === 'completed'}
                  value={thirdId}
                  onChange={(e) => setThirdId(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs font-racing font-bold text-white focus:outline-none focus:border-amber-700/50"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>
                <div className="text-[10px] text-gray-500">Pick 3rd place finisher</div>
              </div>
            </div>

            {/* Bonus Polesitter & Fastest Lap */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-racing font-bold text-purple-400">
                  <span>POLE POSITION (SATURDAY)</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20">10 PTS</span>
                </div>
                <select
                  disabled={selectedRace.status === 'completed'}
                  value={poleSitterId}
                  onChange={(e) => setPoleSitterId(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs font-racing font-bold text-white focus:outline-none focus:border-purple-500/50"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-racing font-bold text-cyan-400">
                  <span>FASTEST LAP OF RACE</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20">10 PTS</span>
                </div>
                <select
                  disabled={selectedRace.status === 'completed'}
                  value={fastestLapId}
                  onChange={(e) => setFastestLapId(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs font-racing font-bold text-white focus:outline-none focus:border-cyan-500/50"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submission Button */}
            {selectedRace.status !== 'completed' ? (
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-500 hover:to-blue-500 text-white font-racing font-bold text-xs tracking-wider shadow-lg shadow-red-950/40 transition-all hover:scale-[1.01]"
              >
                SUBMIT PREDICTION TO THE PADDOCK
              </button>
            ) : (
              <div className="p-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-xs text-blue-300 text-center font-telemetry">
                ROUND COMPLETE • OFFICIAL RACE RESULT LOCKED AND SCORED
              </div>
            )}
          </form>
        </div>

        {/* Right: Verified Official Results & Scoring Breakdown (1 Col) */}
        <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-5">
          <div className="flex items-center space-x-2 text-xs font-racing font-bold text-gray-300 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>OFFICIAL RACE TELEMETRY</span>
          </div>

          {verifiedResult ? (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 space-y-1">
                <div className="font-bold">Verified Results Available</div>
                <div className="text-[11px] text-gray-400">{verifiedResult.officialNotes}</div>
              </div>

              {/* Actual Podium */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
                  <span className="text-yellow-400 font-bold">1st Place:</span>
                  <span className="text-white font-semibold">{getDriverById(verifiedResult.winnerId).name}</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
                  <span className="text-slate-300 font-bold">2nd Place:</span>
                  <span className="text-white font-semibold">{getDriverById(verifiedResult.secondId).name}</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
                  <span className="text-amber-500 font-bold">3rd Place:</span>
                  <span className="text-white font-semibold">{getDriverById(verifiedResult.thirdId).name}</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
                  <span className="text-purple-400 font-bold">Pole Position:</span>
                  <span className="text-white font-semibold">{getDriverById(verifiedResult.poleSitterId).name}</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
                  <span className="text-cyan-400 font-bold">Fastest Lap:</span>
                  <span className="text-white font-semibold">{getDriverById(verifiedResult.fastestLapId).name}</span>
                </div>
              </div>

              {/* User Score Breakdown for this race */}
              {predictions[selectedRoundId] && (
                <div className="p-4 bg-black/40 rounded-2xl border border-white/10 space-y-2">
                  <div className="text-xs font-racing font-bold text-gray-400">YOUR SCORE BREAKDOWN</div>
                  {(() => {
                    const score = calculatePredictionScore(predictions[selectedRoundId], verifiedResult);
                    return (
                      <div className="space-y-1 text-xs">
                        <div className="text-2xl font-racing font-bold text-yellow-400">
                          {score.totalPoints} <span className="text-xs text-gray-400">POINTS EARNED</span>
                        </div>
                        <div className="text-[11px] text-gray-400 space-y-0.5 pt-1">
                          <div>Winner: +{score.breakdown.winnerPoints} pts</div>
                          <div>Podium accuracy: +{score.breakdown.secondPoints + score.breakdown.thirdPoints + score.breakdown.misplacedPoints} pts</div>
                          <div>Pole: +{score.breakdown.polePoints} pts | Fastest Lap: +{score.breakdown.fastestLapPoints} pts</div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-black/30 border border-white/5 text-center space-y-3">
              <Clock className="w-8 h-8 text-gray-500 mx-auto animate-pulse" />
              <div className="font-racing font-bold text-sm text-gray-300">
                Awaiting Official Results
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Scores are not invented. Once verified FIA race classification is logged, points will be calculated automatically.
              </p>
            </div>
          )}

          {/* Official Scoring Rules Reference */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2 text-xs">
            <div className="font-racing font-bold text-gray-400 uppercase tracking-wider">
              Scoring System
            </div>
            <ul className="space-y-1 text-[11px] text-gray-400">
              <li>• Exact Winner: <span className="text-white font-bold">25 pts</span></li>
              <li>• Exact 2nd: <span className="text-white font-bold">15 pts</span> | Exact 3rd: <span className="text-white font-bold">10 pts</span></li>
              <li>• Misplaced Podium: <span className="text-white font-bold">5 pts/driver</span></li>
              <li>• Correct Pole Sitter: <span className="text-white font-bold">10 pts</span></li>
              <li>• Correct Fastest Lap: <span className="text-white font-bold">10 pts</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
