import React, { useState } from 'react';
import { 
  Compass, 
  Search, 
  MapPin, 
  Trophy, 
  CheckCircle, 
  HelpCircle, 
  Award, 
  Palette, 
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Zap,
  Flag
} from 'lucide-react';
import { CIRCUITS, getCircuitById } from '../data/circuits';
import CircuitCard from '../components/CircuitCard';
import Modal from '../components/Modal';
import { storageService } from '../services/storageService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';

export default function TrackMind({ onGenerateLivery, initialCircuit = null }) {
  const [circuits] = useState(CIRCUITS);
  const [favouriteCircuits, setFavouriteCircuits] = useState(storageService.get('favouriteCircuits', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCircuit, setSelectedCircuit] = useState(initialCircuit);
  const [quizScores, setQuizScores] = useState(storageService.get('quizScores', {}));

  // Quiz Modal State
  const [activeQuizCircuit, setActiveQuizCircuit] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const toggleFavorite = (circuitId) => {
    const updated = storageService.toggleFavouriteCircuit(circuitId);
    setFavouriteCircuits(updated);
  };

  const handleOpenCircuitDetails = (circuit) => {
    f1Audio.playClick();
    storageService.markCircuitExplored(circuit.id);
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

  const filteredCircuits = circuits.filter(c => {
    return c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.grandPrixName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-telemetry text-red-500 mb-1">
            <Compass className="w-4 h-4" />
            <span>2026 CALENDAR • 24 GRAND PRIX CIRCUITS</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-racing font-black text-white tracking-wide">
            TRACKMIND
          </h1>
          <p className="text-xs text-gray-400">
            Interactive circuit explorer, telemetry braking maps, track guides, and circuit learning quizzes.
          </p>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search circuit, country, GP name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50"
          />
        </div>
      </div>

      {/* Grid of 2026 Circuits */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCircuits.map((circuit) => (
          <CircuitCard
            key={circuit.id}
            circuit={circuit}
            isFavorite={favouriteCircuits.includes(circuit.id)}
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

      {/* Circuit Detail Modal */}
      {selectedCircuit && (
        <Modal
          isOpen={!!selectedCircuit}
          onClose={() => setSelectedCircuit(null)}
          title={`CIRCUIT TELEMETRY • ${selectedCircuit.name.toUpperCase()}`}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-black/40 border border-white/10">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{selectedCircuit.flag}</span>
                  <h3 className="text-lg font-racing font-bold text-white">{selectedCircuit.grandPrixName}</h3>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {selectedCircuit.location}, {selectedCircuit.country} • Round {selectedCircuit.round} • {selectedCircuit.eventDates}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => startQuiz(selectedCircuit)}
                  className="px-4 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/40 border border-purple-500/40 text-purple-300 font-racing font-bold text-xs flex items-center space-x-1.5 transition-colors"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>TAKE TRACK QUIZ</span>
                </button>

                <button
                  onClick={() => {
                    const livery = selectedCircuit.inspiredLivery;
                    setSelectedCircuit(null);
                    if (onGenerateLivery) onGenerateLivery(livery);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-lg shadow-red-950/40"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>THEMED LIVERY</span>
                </button>
              </div>
            </div>

            {/* Large Interactive Track Map Drawing */}
            <div className="h-64 sm:h-80 bg-black/60 rounded-2xl border border-white/10 flex items-center justify-center p-6 relative overflow-hidden">
              <svg viewBox="0 0 450 400" className="w-full h-full filter drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                {/* Thick Track Base */}
                <path
                  d={selectedCircuit.svgPath}
                  fill="none"
                  stroke="#1c212f"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Inner Tarmac */}
                <path
                  d={selectedCircuit.svgPath}
                  fill="none"
                  stroke="#0a0d14"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Glowing Apex Racing Line */}
                <path
                  d={selectedCircuit.svgPath}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Start Grid Marker */}
                <circle cx="100" cy="280" r="6" fill="#facc15" />
              </svg>

              <div className="absolute top-4 left-4 text-xs font-telemetry text-gray-400 bg-black/70 px-3 py-1.5 rounded-lg border border-white/10">
                DRS ZONES: <span className="text-white font-bold">{selectedCircuit.drsZones}</span> | DIRECTION: <span className="text-white font-bold">{selectedCircuit.raceDirection}</span>
              </div>
            </div>

            {/* Turn-by-Turn Key Sections */}
            <div>
              <h4 className="text-xs font-racing font-bold text-gray-400 uppercase tracking-wider mb-2">
                Notable Turns & Braking Zones
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedCircuit.turns.map((turn) => (
                  <div key={turn.number} className="p-3 bg-black/30 rounded-xl border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-racing font-bold text-white">
                        Turn {turn.number} • {turn.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-gray-300 font-mono">
                        {turn.speed} Speed • Gear {turn.gear}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {turn.advice}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Beginner Guide & Famous Moments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-2">
                <h5 className="text-xs font-racing font-bold text-cyan-400 uppercase tracking-wide">
                  Driving Strategy & Setup
                </h5>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {selectedCircuit.drivingGuide}
                </p>
              </div>

              <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-2">
                <h5 className="text-xs font-racing font-bold text-amber-400 uppercase tracking-wide">
                  Iconic Moments & History
                </h5>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {selectedCircuit.famousMoments}
                </p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Interactive Circuit Quiz Modal */}
      {activeQuizCircuit && (
        <Modal
          isOpen={!!activeQuizCircuit}
          onClose={() => setActiveQuizCircuit(null)}
          title={`CIRCUIT KNOWLEDGE CHALLENGE • ${activeQuizCircuit.name.toUpperCase()}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-5">
            <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-2xl">
              <div className="flex items-center space-x-2 text-xs font-racing font-bold text-purple-400 mb-2">
                <Award className="w-4 h-4" />
                <span>CIRCUIT LEARNING MODE</span>
              </div>
              <h3 className="text-sm font-semibold text-white leading-relaxed">
                {activeQuizCircuit.quiz.question}
              </h3>
            </div>

            {/* Options */}
            <div className="space-y-2">
              {activeQuizCircuit.quiz.options.map((opt, idx) => {
                const isSelected = selectedAnswer === idx;
                const isCorrect = idx === activeQuizCircuit.quiz.correctIndex;
                let btnStyle = 'bg-black/30 border-white/10 text-gray-300 hover:bg-white/5';

                if (quizSubmitted) {
                  if (isCorrect) btnStyle = 'bg-emerald-950/40 border-emerald-500 text-emerald-300 font-bold';
                  else if (isSelected) btnStyle = 'bg-red-950/40 border-red-500 text-red-300';
                } else if (isSelected) {
                  btnStyle = 'bg-purple-600/30 border-purple-500 text-white font-bold';
                }

                return (
                  <button
                    key={idx}
                    disabled={quizSubmitted}
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedAnswer(idx);
                    }}
                    className={`w-full p-3 rounded-xl border text-left text-xs transition-colors flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {quizSubmitted && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation after submission */}
            {quizSubmitted && (
              <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-xs text-gray-300 animate-fadeIn">
                <span className="font-bold text-white">Analysis: </span>
                {activeQuizCircuit.quiz.explanation}
              </div>
            )}

            {/* Action */}
            <div className="pt-2 flex justify-end">
              {!quizSubmitted ? (
                <button
                  disabled={selectedAnswer === null}
                  onClick={handleAnswerSubmit}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-racing font-bold text-xs shadow-lg shadow-purple-950/40 transition-colors"
                >
                  CONFIRM ANSWER
                </button>
              ) : (
                <button
                  onClick={() => setActiveQuizCircuit(null)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-racing font-bold text-xs transition-colors"
                >
                  CLOSE
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
