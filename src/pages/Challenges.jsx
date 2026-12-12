import React, { useState } from 'react';
import {
  Target,
  Trophy,
  Check,
  Clock,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { RACE_CALENDAR } from '../data/raceCalendar';
import { VERIFIED_RACE_RESULTS } from '../data/raceResults';
import { getCircuitById } from '../data/circuits';
import { DRIVERS, getDriverById } from '../data/drivers';
import { ACHIEVEMENTS } from '../data/achievements';
import { storageService } from '../services/storageService';
import { calculatePredictionScore, calculateSeasonStats } from '../services/predictionService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { Select } from '../components/ui/FormControls';

export default function Challenges() {
  const [calendar] = useState(RACE_CALENDAR);
  const [selectedRoundId, setSelectedRoundId] = useState('round-3-melbourne');
  const [predictions, setPredictions] = useState(storageService.getPredictions());

  const currentSavedPrediction = predictions[selectedRoundId] || {};
  const [winnerId, setWinnerId] = useState(currentSavedPrediction.winnerId || 'norris');
  const [secondId, setSecondId] = useState(currentSavedPrediction.secondId || 'verstappen');
  const [thirdId, setThirdId] = useState(currentSavedPrediction.thirdId || 'leclerc');
  const [poleSitterId, setPoleSitterId] = useState(currentSavedPrediction.poleSitterId || 'norris');
  const [fastestLapId, setFastestLapId] = useState(currentSavedPrediction.fastestLapId || 'piastri');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  const selectedRace = calendar.find((r) => r.id === selectedRoundId) || calendar[0];
  const selectedCircuit = getCircuitById(selectedRace.circuitId);
  const verifiedResult = VERIFIED_RACE_RESULTS[selectedRoundId];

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
        colors: ['#e10600', '#10b981', '#f59e0b']
      });
    } catch {
      // safe fallback
    }

    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3000);
  };

  const stats = calculateSeasonStats(predictions);
  const unlockedBadgesCount = storageService.getUnlockedAchievements().length;
  const predictedRoundsCount = Object.keys(predictions).length;

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="GridPredict • 2026 Official Challenge"
        icon={Target}
        title="GRAND PRIX PREDICTION HUB"
        subtitle="Lock in your podium, pole, and fastest lap forecasts. Earn points and climb the local paddock leaderboard."
        actions={
          <div className="apx-metric-card" style={{ padding: '12px 18px' }}>
            <Trophy size={22} style={{ color: 'var(--accent-amber)' }} />
            <div>
              <div className="apx-metric-label">Season Score</div>
              <div className="apx-metric-value" style={{ color: '#fbbf24', fontSize: '1.15rem' }}>
                {stats.totalPoints} PTS
              </div>
            </div>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="apx-grid apx-grid--4">
        <Card padding="sm">
          <div className="apx-metric-label">Races Scored</div>
          <div className="apx-metric-value">{stats.scoredRacesCount}</div>
        </Card>
        <Card padding="sm">
          <div className="apx-metric-label">Winner Accuracy</div>
          <div className="apx-metric-value" style={{ color: '#34d399' }}>{stats.winAccuracy}%</div>
        </Card>
        <Card padding="sm">
          <div className="apx-metric-label">Perfect Podiums</div>
          <div className="apx-metric-value" style={{ color: '#fbbf24' }}>{stats.perfectPodiumsCount}</div>
        </Card>
        <Card padding="sm">
          <div className="apx-metric-label">Current Streak</div>
          <div className="apx-metric-value" style={{ color: '#f87171' }}>{stats.currentStreak} RACES</div>
        </Card>
      </div>

      {/* Season Challenge Progress Indicator */}
      <Card padding="sm" className="apx-stack-sm">
        <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <span className="font-racing" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
            2026 PREDICTION COVERAGE: {predictedRoundsCount} / {calendar.length} ROUNDS LOCKED IN
          </span>
          <span className="font-mono apx-muted" style={{ fontSize: '0.72rem' }}>
            ACHIEVEMENTS: <strong style={{ color: 'var(--accent-cyan)' }}>{unlockedBadgesCount} / {ACHIEVEMENTS.length}</strong>
          </span>
        </div>
        <div className="apx-progress">
          <div
            className="apx-progress__fill"
            style={{
              width: `${Math.round((predictedRoundsCount / Math.max(1, calendar.length)) * 100)}%`,
              background: 'linear-gradient(90deg, var(--accent-red), var(--accent-cyan))'
            }}
          />
        </div>
      </Card>

      {/* Race Selector Strip */}
      <div className="apx-stack-sm">
        <label className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>
          Select Grand Prix Round
        </label>
        <div className="apx-round-strip">
          {calendar.map((race) => {
            const isSelected = race.id === selectedRoundId;
            const isCompleted = race.status === 'completed';
            const isOpen = race.status === 'open';
            const hasUserPrediction = !!predictions[race.id];

            return (
              <button
                key={race.id}
                type="button"
                onClick={() => handleSelectRound(race.id)}
                className={`apx-round-btn ${isSelected ? 'apx-round-btn--active' : ''}`.trim()}
              >
                <div className="apx-between">
                  <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-red)' }}>
                    R{race.round}
                  </span>
                  <Badge
                    variant={isCompleted ? 'cyan' : isOpen ? 'emerald' : 'neutral'}
                    live={isOpen}
                    liveColor="emerald"
                  >
                    {race.status}
                  </Badge>
                </div>
                <div className="font-racing apx-clamp-1" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
                  {race.name}
                </div>
                <div className="apx-between apx-muted" style={{ fontSize: '0.7rem' }}>
                  <span>{new Date(race.date).toLocaleDateString()}</span>
                  {hasUserPrediction && <span style={{ color: '#34d399', fontWeight: 600 }}>✓ Saved</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Prediction Interface & Round Details */}
      <div className="apx-grid apx-grid--2-1">
        <Card className="apx-stack-lg">
          <div className="apx-between" style={{ flexWrap: 'wrap', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 16 }}>
            <div>
              <h2 className="apx-card-title">{selectedRace.name}</h2>
              <p className="apx-muted" style={{ marginTop: 4 }}>
                {selectedCircuit?.name} • Deadline: {new Date(selectedRace.deadline).toUTCString()}
              </p>
            </div>
            <Badge variant={selectedRace.status === 'open' ? 'emerald' : 'neutral'}>
              {selectedRace.status === 'open' ? 'Predictions Open' : selectedRace.status.toUpperCase()}
            </Badge>
          </div>

          {validationError && (
            <div className="apx-alert apx-alert--error apx-fade-in">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{validationError}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="apx-alert apx-alert--success apx-fade-in">
              <Check size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Prediction submitted and saved locally! Good luck on race day.</span>
            </div>
          )}

          <form onSubmit={handlePredictionSubmit} className="apx-stack-md">
            <div className="apx-grid apx-grid--3">
              <div className="apx-podium-slot apx-podium-slot--p1">
                <div className="apx-between">
                  <span className="font-racing" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24' }}>
                    P1 WINNER
                  </span>
                  <Badge variant="amber">25 PTS</Badge>
                </div>
                <Select
                  disabled={selectedRace.status === 'completed'}
                  value={winnerId}
                  onChange={(e) => setWinnerId(e.target.value)}
                  className="font-racing"
                  aria-label="Predicted race winner"
                >
                  {DRIVERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (#{d.number} - {d.team})
                    </option>
                  ))}
                </Select>
                <div className="apx-muted" style={{ fontSize: '0.7rem' }}>Pick top step of the podium</div>
              </div>

              <div className="apx-podium-slot apx-podium-slot--p2">
                <div className="apx-between">
                  <span className="font-racing" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#cbd5e1' }}>
                    P2 RUNNER-UP
                  </span>
                  <Badge variant="neutral">15 PTS</Badge>
                </div>
                <Select
                  disabled={selectedRace.status === 'completed'}
                  value={secondId}
                  onChange={(e) => setSecondId(e.target.value)}
                  className="font-racing"
                  aria-label="Predicted second place"
                >
                  {DRIVERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (#{d.number} - {d.team})
                    </option>
                  ))}
                </Select>
                <div className="apx-muted" style={{ fontSize: '0.7rem' }}>Pick 2nd place finisher</div>
              </div>

              <div className="apx-podium-slot apx-podium-slot--p3">
                <div className="apx-between">
                  <span className="font-racing" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b' }}>
                    P3 PODIUM
                  </span>
                  <Badge variant="amber">10 PTS</Badge>
                </div>
                <Select
                  disabled={selectedRace.status === 'completed'}
                  value={thirdId}
                  onChange={(e) => setThirdId(e.target.value)}
                  className="font-racing"
                  aria-label="Predicted third place"
                >
                  {DRIVERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (#{d.number} - {d.team})
                    </option>
                  ))}
                </Select>
                <div className="apx-muted" style={{ fontSize: '0.7rem' }}>Pick 3rd place finisher</div>
              </div>
            </div>

            <div className="apx-grid apx-grid--2">
              <div className="apx-podium-slot">
                <div className="apx-between">
                  <span className="font-racing" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#c4b5fd' }}>
                    POLE POSITION (SATURDAY)
                  </span>
                  <Badge variant="purple">10 PTS</Badge>
                </div>
                <Select
                  disabled={selectedRace.status === 'completed'}
                  value={poleSitterId}
                  onChange={(e) => setPoleSitterId(e.target.value)}
                  className="font-racing"
                  aria-label="Predicted pole sitter"
                >
                  {DRIVERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (#{d.number} - {d.team})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="apx-podium-slot">
                <div className="apx-between">
                  <span className="font-racing" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                    FASTEST LAP OF RACE
                  </span>
                  <Badge variant="cyan">10 PTS</Badge>
                </div>
                <Select
                  disabled={selectedRace.status === 'completed'}
                  value={fastestLapId}
                  onChange={(e) => setFastestLapId(e.target.value)}
                  className="font-racing"
                  aria-label="Predicted fastest lap driver"
                >
                  {DRIVERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (#{d.number} - {d.team})
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {selectedRace.status !== 'completed' ? (
              <Button type="submit" variant="primary" size="lg" fullWidth>
                Submit Prediction to the Paddock
              </Button>
            ) : (
              <div className="apx-alert apx-alert--info" style={{ justifyContent: 'center' }}>
                <span className="font-telemetry">ROUND COMPLETE • OFFICIAL RACE RESULT LOCKED AND SCORED</span>
              </div>
            )}
          </form>
        </Card>

        <Card className="apx-stack-md">
          <div className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>
            <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
            <span>Official Race Telemetry</span>
          </div>

          {verifiedResult ? (
            <div className="apx-stack-md">
              <div className="apx-alert apx-alert--success" style={{ flexDirection: 'column', gap: '4px' }}>
                <strong>Verified Results Available</strong>
                <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>{verifiedResult.officialNotes}</span>
              </div>

              <div className="apx-stack-sm">
                {[
                  { label: '1st Place', val: getDriverById(verifiedResult.winnerId).name, color: '#fbbf24' },
                  { label: '2nd Place', val: getDriverById(verifiedResult.secondId).name, color: '#cbd5e1' },
                  { label: '3rd Place', val: getDriverById(verifiedResult.thirdId).name, color: '#f59e0b' },
                  { label: 'Pole Position', val: getDriverById(verifiedResult.poleSitterId).name, color: '#c4b5fd' },
                  { label: 'Fastest Lap', val: getDriverById(verifiedResult.fastestLapId).name, color: 'var(--accent-cyan)' }
                ].map((item) => (
                  <div key={item.label} className="apx-inset apx-between" style={{ padding: '10px 14px', fontSize: '0.8rem' }}>
                    <span style={{ color: item.color, fontWeight: 700 }}>{item.label}</span>
                    <span style={{ color: '#fff', fontWeight: 600 }}>{item.val}</span>
                  </div>
                ))}
              </div>

              {predictions[selectedRoundId] && (
                <div className="apx-inset apx-stack-sm">
                  <div className="apx-metric-label">Your Score Breakdown</div>
                  {(() => {
                    const score = calculatePredictionScore(predictions[selectedRoundId], verifiedResult);
                    return (
                      <div className="apx-stack-sm">
                        <div className="apx-metric-value" style={{ color: '#fbbf24' }}>
                          {score.totalPoints}{' '}
                          <span className="apx-muted">POINTS EARNED</span>
                        </div>
                        <div className="apx-muted" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                          <div>Winner: +{score.breakdown.winnerPoints} pts</div>
                          <div>
                            Podium accuracy: +{score.breakdown.secondPoints + score.breakdown.thirdPoints + score.breakdown.misplacedPoints} pts
                          </div>
                          <div>
                            Pole: +{score.breakdown.polePoints} pts | Fastest Lap: +{score.breakdown.fastestLapPoints} pts
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : (
            <div className="apx-inset apx-stack-sm" style={{ textAlign: 'center', padding: '24px 16px', alignItems: 'center' }}>
              <Clock size={28} style={{ color: 'var(--text-muted)' }} />
              <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                Awaiting Official Results
              </div>
              <p className="apx-muted" style={{ lineHeight: 1.55 }}>
                Scores are not invented. Once verified FIA race classification is logged, points will be calculated automatically.
              </p>
            </div>
          )}

          <div className="apx-inset apx-stack-sm">
            <div className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>Scoring System</div>
            <ul className="apx-muted" style={{ listStyle: 'none', lineHeight: 1.7 }}>
              <li>• Exact Winner: <strong style={{ color: '#fff' }}>25 pts</strong></li>
              <li>• Exact 2nd: <strong style={{ color: '#fff' }}>15 pts</strong> | Exact 3rd: <strong style={{ color: '#fff' }}>10 pts</strong></li>
              <li>• Misplaced Podium: <strong style={{ color: '#fff' }}>5 pts/driver</strong></li>
              <li>• Correct Pole Sitter: <strong style={{ color: '#fff' }}>10 pts</strong></li>
              <li>• Correct Fastest Lap: <strong style={{ color: '#fff' }}>10 pts</strong></li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
