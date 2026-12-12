import React, { useState } from 'react';
import {
  Compass,
  Search,
  CheckCircle,
  Award,
  Palette
} from 'lucide-react';
import { CIRCUITS } from '../data/circuits';
import CircuitCard from '../components/CircuitCard';
import Modal from '../components/Modal';
import { storageService } from '../services/storageService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';

export default function TrackMind({ onGenerateLivery, initialCircuit = null }) {
  const [circuits] = useState(CIRCUITS);
  const [favouriteCircuits, setFavouriteCircuits] = useState(storageService.get('favouriteCircuits', []));
  const [exploredCircuits, setExploredCircuits] = useState(storageService.get('exploredCircuits', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedCircuit, setSelectedCircuit] = useState(initialCircuit);
  const [quizScores, setQuizScores] = useState(storageService.get('quizScores', {}));

  const [activeQuizCircuit, setActiveQuizCircuit] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const toggleFavorite = (circuitId) => {
    const updated = storageService.toggleFavouriteCircuit(circuitId);
    setFavouriteCircuits(updated);
  };

  const handleOpenCircuitDetails = (circuit) => {
    f1Audio.playClick();
    const updatedExplored = storageService.markCircuitExplored(circuit.id);
    setExploredCircuits(updatedExplored);
    setSelectedCircuit(circuit);
    evaluateAchievements();
  };

  const startQuiz = (circuit) => {
    f1Audio.playClick();
    setActiveQuizCircuit(circuit);
    setSelectedAnswer(null);
    setQuizSubmitted(false);
  };

  const handleAnswerSubmit = () => {
    if (selectedAnswer === null || !activeQuizCircuit) return;
    f1Audio.playClick();
    setQuizSubmitted(true);

    const isCorrect = selectedAnswer === activeQuizCircuit.quiz.correctIndex;
    if (isCorrect) {
      f1Audio.playPaddockChime();
      const updatedScores = storageService.saveQuizScore(activeQuizCircuit.id, 100);
      setQuizScores(updatedScores);
      evaluateAchievements();

      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 }
        });
      } catch {
        // safe fallback
      }
    }
  };

  const masteredCount = Object.values(quizScores).filter((s) => s >= 100).length;

  const filteredCircuits = circuits.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.grandPrixName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'mastered') return (quizScores[c.id] || 0) >= 100;
    if (activeFilter === 'favorites') return favouriteCircuits.includes(c.id);
    if (activeFilter === 'high-drs') return c.drsZones >= 3;
    return true;
  });

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="2026 Calendar • Interactive Circuit Explorer"
        icon={Compass}
        title="TRACKMIND"
        subtitle="Interactive circuit explorer, telemetry braking maps, track guides, and circuit learning quizzes."
        actions={
          <div className="apx-search-wrap" style={{ minWidth: 260 }}>
            <Search size={16} className="apx-search-icon" />
            <input
              type="text"
              placeholder="Search circuit, country, GP name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="apx-input apx-input--search"
              aria-label="Search circuits"
            />
          </div>
        }
      />

      {/* Circuit Mastery Telemetry Strip & Filters */}
      <div className="apx-card apx-card-pad--sm apx-between" style={{ flexWrap: 'wrap', gap: '14px' }}>
        <div className="apx-row-wrap" style={{ gap: '18px' }}>
          <div>
            <div className="apx-metric-label">Circuits Explored</div>
            <div className="font-racing" style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
              {exploredCircuits.length} / {circuits.length}
            </div>
          </div>
          <div>
            <div className="apx-metric-label">Quizzes Mastered</div>
            <div className="font-racing" style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
              {masteredCount} / {circuits.length}
            </div>
          </div>
          <div>
            <div className="apx-metric-label">Bookmarked</div>
            <div className="font-racing" style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-red)' }}>
              {favouriteCircuits.length}
            </div>
          </div>
        </div>

        <div className="apx-segmented" role="group" aria-label="Filter circuits">
          {[
            { id: 'all', label: `All (${circuits.length})` },
            { id: 'mastered', label: `Mastered (${masteredCount})` },
            { id: 'high-drs', label: '3+ DRS Zones' },
            { id: 'favorites', label: 'Favourites' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                f1Audio.playClick();
                setActiveFilter(tab.id);
              }}
              className={`apx-tab ${activeFilter === tab.id ? 'apx-tab--active' : ''}`.trim()}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="apx-grid apx-grid--3">
        {filteredCircuits.map((circuit) => (
          <CircuitCard
            key={circuit.id}
            circuit={circuit}
            isFavorite={favouriteCircuits.includes(circuit.id)}
            isQuizMastered={(quizScores[circuit.id] || 0) >= 100}
            onToggleFavorite={toggleFavorite}
            onLearnMore={() => handleOpenCircuitDetails(circuit)}
            onGenerateLivery={() => {
              if (onGenerateLivery) {
                onGenerateLivery(circuit.inspiredLivery);
              }
            }}
          />
        ))}
      </div>

      {selectedCircuit && (
        <Modal
          isOpen={!!selectedCircuit}
          onClose={() => setSelectedCircuit(null)}
          title={`CIRCUIT TELEMETRY • ${selectedCircuit.name.toUpperCase()}`}
          size="lg"
        >
          <div className="apx-inset apx-between" style={{ flexWrap: 'wrap' }}>
            <div>
              <div className="apx-row" style={{ gap: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>{selectedCircuit.flag}</span>
                <h3 className="apx-card-title">{selectedCircuit.grandPrixName}</h3>
              </div>
              <p className="apx-muted" style={{ marginTop: 4 }}>
                {selectedCircuit.location}, {selectedCircuit.country} • Round {selectedCircuit.round} • {selectedCircuit.eventDates}
              </p>
            </div>

            <div className="apx-row-wrap">
              <Button variant="purple" size="sm" onClick={() => startQuiz(selectedCircuit)}>
                <Award size={14} />
                <span>Take Track Quiz</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const livery = selectedCircuit.inspiredLivery;
                  setSelectedCircuit(null);
                  if (onGenerateLivery) onGenerateLivery(livery);
                }}
              >
                <Palette size={14} />
                <span>Themed Livery</span>
              </Button>
            </div>
          </div>

          <div className="apx-stat-strip" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
            <div>
              <div className="apx-stat-strip__label">LENGTH</div>
              <div className="apx-stat-strip__val">{selectedCircuit.circuitLengthKm} km</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">CORNERS</div>
              <div className="apx-stat-strip__val">{selectedCircuit.corners}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">DRS ZONES</div>
              <div className="apx-stat-strip__val">{selectedCircuit.drsZones}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">LAP RECORD</div>
              <div className="apx-stat-strip__val">{selectedCircuit.lapRecord?.time}</div>
            </div>
          </div>

          <div className="apx-track-preview apx-track-preview--lg">
            <svg viewBox="0 0 450 400" className="apx-track-svg">
              <path
                d={selectedCircuit.svgPath}
                fill="none"
                stroke="#1c2334"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={selectedCircuit.svgPath}
                fill="none"
                stroke="#0a0d14"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={selectedCircuit.svgPath}
                fill="none"
                stroke="#e10600"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="100" cy="280" r="6" fill="#f59e0b" />
            </svg>

            <div
              className="apx-hud-chip"
              style={{ position: 'absolute', top: 12, left: 12, pointerEvents: 'none' }}
            >
              DRS ZONES: <strong style={{ color: '#fff' }}>{selectedCircuit.drsZones}</strong> | DIRECTION:{' '}
              <strong style={{ color: '#fff' }}>{selectedCircuit.raceDirection}</strong>
            </div>
          </div>

          <div className="apx-stack-sm">
            <h4 className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>
              Notable Turns & Braking Zones
            </h4>
            <div className="apx-grid apx-grid--2">
              {selectedCircuit.turns.map((turn) => (
                <div key={turn.number} className="apx-inset apx-stack-sm">
                  <div className="apx-between">
                    <span className="font-racing" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
                      Turn {turn.number} • {turn.name}
                    </span>
                    <Badge variant="neutral">
                      {turn.speed} • G{turn.gear}
                    </Badge>
                  </div>
                  <p className="apx-muted" style={{ color: 'var(--text-secondary)' }}>{turn.advice}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="apx-grid apx-grid--2">
            <div className="apx-inset apx-stack-sm">
              <h5 className="apx-kicker apx-kicker--cyan">Driving Strategy & Setup</h5>
              <p className="apx-subtitle" style={{ fontSize: '0.8rem' }}>{selectedCircuit.drivingGuide}</p>
            </div>

            <div className="apx-inset apx-stack-sm">
              <h5 className="apx-kicker" style={{ color: 'var(--accent-amber)' }}>Iconic Moments & History</h5>
              <p className="apx-subtitle" style={{ fontSize: '0.8rem' }}>{selectedCircuit.famousMoments}</p>
            </div>
          </div>
        </Modal>
      )}

      {activeQuizCircuit && (
        <Modal
          isOpen={!!activeQuizCircuit}
          onClose={() => setActiveQuizCircuit(null)}
          title={`CIRCUIT KNOWLEDGE CHALLENGE • ${activeQuizCircuit.name.toUpperCase()}`}
          size="sm"
        >
          <div className="apx-alert apx-alert--info" style={{ flexDirection: 'column', gap: '8px' }}>
            <div className="apx-kicker" style={{ color: '#c4b5fd' }}>
              <Award size={14} />
              <span>Circuit Learning Mode</span>
            </div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', lineHeight: 1.45 }}>
              {activeQuizCircuit.quiz.question}
            </h3>
          </div>

          <div className="apx-stack-sm">
            {activeQuizCircuit.quiz.options.map((opt, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === activeQuizCircuit.quiz.correctIndex;
              const extraStyle = {};

              if (quizSubmitted) {
                if (isCorrect) {
                  extraStyle.background = 'var(--accent-emerald-soft)';
                  extraStyle.borderColor = 'var(--accent-emerald)';
                  extraStyle.color = '#6ee7b7';
                } else if (isSelected) {
                  extraStyle.background = 'var(--accent-red-soft)';
                  extraStyle.borderColor = 'var(--accent-red)';
                  extraStyle.color = '#fca5a5';
                }
              } else if (isSelected) {
                extraStyle.background = 'var(--accent-purple-soft)';
                extraStyle.borderColor = 'var(--accent-purple)';
                extraStyle.color = '#fff';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={quizSubmitted}
                  onClick={() => {
                    f1Audio.playClick();
                    setSelectedAnswer(idx);
                  }}
                  className="apx-inset apx-between"
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    fontSize: '0.82rem',
                    fontWeight: isSelected || (quizSubmitted && isCorrect) ? 700 : 500,
                    ...extraStyle
                  }}
                >
                  <span>{opt}</span>
                  {quizSubmitted && isCorrect && <CheckCircle size={16} style={{ color: 'var(--accent-emerald)' }} />}
                </button>
              );
            })}
          </div>

          {quizSubmitted && (
            <div className="apx-inset apx-fade-in" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: '#fff' }}>Analysis: </strong>
              {activeQuizCircuit.quiz.explanation}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            {!quizSubmitted ? (
              <Button
                variant="purple"
                disabled={selectedAnswer === null}
                onClick={handleAnswerSubmit}
              >
                Confirm Answer
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setActiveQuizCircuit(null)}>
                Close
              </Button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
