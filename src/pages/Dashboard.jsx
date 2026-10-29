import React, { useState } from 'react';
import { 
  Palette, 
  Target, 
  Compass, 
  Trophy, 
  Users, 
  Flame, 
  ArrowRight, 
  Sparkles, 
  Calendar,
  Clock,
  HardHat,
  ChevronRight,
  Shield,
  Star,
  Zap
} from 'lucide-react';
import { DRIVERS, getDriverById } from '../data/drivers';
import { CIRCUITS, getCircuitById } from '../data/circuits';
import { RACE_CALENDAR, getNextRace } from '../data/raceCalendar';
import { ACHIEVEMENTS } from '../data/achievements';
import { storageService } from '../services/storageService';
import { calculateSeasonStats } from '../services/predictionService';
import { f1Audio } from '../utils/audio';

export default function Dashboard({ setActivePage, setSelectedDriver, setSelectedCircuit }) {
  const [savedCars] = useState(storageService.getSavedCars());
  const [profile] = useState(storageService.get('userProfile', { nickname: 'ApexDriver_01' }));
  const [favouriteDrivers] = useState(storageService.get('favouriteDrivers', ['verstappen', 'norris']));
  const [favouriteCircuits] = useState(storageService.get('favouriteCircuits', ['sakhir', 'monaco', 'spa']));
  const [unlockedAchievements] = useState(storageService.getUnlockedAchievements());
  const [stats] = useState(calculateSeasonStats(storageService.getPredictions()));

  const nextRace = getNextRace();
  const nextCircuit = getCircuitById(nextRace?.circuitId);
  const featuredDriver = getDriverById('norris'); // McLaren 2026 title challenger
  const featuredCircuit = getCircuitById('spa'); // Circuit of the week

  const navigateTo = (page, data = null) => {
    f1Audio.playClick();
    if (page === 'drivers' && data) setSelectedDriver(data);
    if (page === 'trackmind' && data) setSelectedCircuit(data);
    setActivePage(page);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel-elevated border border-white/10 p-6 md:p-8 bg-gradient-to-r from-red-950/30 via-slate-900/60 to-blue-950/30">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-xs font-telemetry text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span>2026 SEASON TELEMETRY PADDOCK ACTIVE</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-racing font-black text-white tracking-wide">
              WELCOME BACK, {profile.nickname.toUpperCase()}
            </h1>
            <p className="text-sm text-gray-300 max-w-xl">
              F1 Aero studio online. Explore circuits, tune ground-effect aerodynamics, and lock in your official Grand Prix predictions.
            </p>
          </div>

          {/* Quick Shortcuts */}
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => navigateTo('carstudio')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs shadow-lg shadow-red-950/50 transition-all hover:scale-105"
            >
              <Palette className="w-4 h-4" />
              <span>LAUNCH CAR STUDIO</span>
            </button>
            <button
              onClick={() => navigateTo('challenges')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-racing font-bold text-xs transition-colors"
            >
              <Target className="w-4 h-4 text-amber-400" />
              <span>PREDICT NEXT GP</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Performance & Stat Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-telemetry text-gray-400">CHALLENGE POINTS</div>
            <div className="text-xl font-racing font-bold text-white">{stats.totalPoints} PTS</div>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-telemetry text-gray-400">WIN ACCURACY</div>
            <div className="text-xl font-racing font-bold text-white">{stats.winAccuracy}%</div>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-telemetry text-gray-400">LONGEST STREAK</div>
            <div className="text-xl font-racing font-bold text-white">{stats.longestStreak} RACES</div>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-telemetry text-gray-400">BADGES UNLOCKED</div>
            <div className="text-xl font-racing font-bold text-white">
              {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Next Upcoming Grand Prix & Featured 3D Spec */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Next Grand Prix Card (2 Cols) */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-racing font-bold text-red-500 tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>UPCOMING ROUND • {nextRace?.name}</span>
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold uppercase">
                Predictions Open
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-racing font-bold text-white">{nextCircuit?.name}</h2>
                <p className="text-xs text-gray-400 mt-1">
                  {nextCircuit?.location}, {nextCircuit?.country} • {nextCircuit?.circuitLengthKm} km • {nextCircuit?.corners} Corners
                </p>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-gray-500 font-telemetry">WEEKEND SCHEDULE</div>
                <div className="text-sm font-semibold text-gray-200">{nextCircuit?.eventDates}</div>
              </div>
            </div>

            {/* Circuit Outline Mini Visual */}
            <div className="h-44 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-center p-4 relative overflow-hidden mb-4">
              <svg viewBox="0 0 450 400" className="w-full h-full max-h-36 filter drop-shadow-[0_0_12px_rgba(239,68,68,0.4)]">
                <path
                  d={nextCircuit?.svgPath}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="absolute top-3 left-3 text-xs font-telemetry text-gray-400">
                DRS ZONES: <span className="text-white font-bold">{nextCircuit?.drsZones}</span>
              </div>
              <div className="absolute bottom-3 right-3 text-xs font-telemetry text-gray-400">
                LAP RECORD: <span className="text-white font-bold">{nextCircuit?.lapRecord?.time}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => navigateTo('trackmind', nextCircuit)}
              className="text-xs text-gray-400 hover:text-white flex items-center space-x-1"
            >
              <span>Explore full circuit briefing</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigateTo('challenges')}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs transition-colors flex items-center space-x-2 shadow-lg shadow-red-950/40"
            >
              <span>Submit Prediction</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Featured Car In Garage Preview */}
        <div className="glass-panel rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-racing font-bold text-red-500 tracking-wider">
                ACTIVE CAR IN GARAGE
              </span>
              <span className="text-xs text-gray-400 font-mono">
                {savedCars.length} CREATIONS
              </span>
            </div>

            <div className="h-44 rounded-2xl bg-gradient-to-br from-zinc-900 to-black border border-white/10 flex flex-col items-center justify-center p-4 relative overflow-hidden mb-4">
              <div className="text-5xl mb-2 filter drop-shadow">🏎️</div>
              <div className="text-base font-racing font-bold text-white text-center">
                {savedCars[0]?.name || 'Oracle RB26 Aero-Spec'}
              </div>
              <div className="text-xs font-telemetry text-amber-400 mt-1">
                {savedCars[0]?.customName || 'APX-RB26'} • #{savedCars[0]?.driverNumber || 1}
              </div>
            </div>

            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex justify-between border-b border-white/5 pb-1.5">
                <span className="text-gray-500">Paint Finish:</span>
                <span className="font-semibold capitalize">{savedCars[0]?.paintFinish || 'Matte'}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-1.5">
                <span className="text-gray-500">Downforce Spec:</span>
                <span className="font-semibold uppercase text-cyan-400">High Aero Level</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigateTo('carstudio')}
            className="w-full mt-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-racing font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
          >
            <Palette className="w-4 h-4 text-red-400" />
            <span>OPEN IN 3D CAR STUDIO</span>
          </button>
        </div>
      </div>

      {/* Featured Driver & Driver Comparison Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Featured Driver */}
        <div className="glass-panel rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-racing font-bold text-amber-400 tracking-wider">
              FEATURED DRIVER
            </span>
            <button
              onClick={() => navigateTo('drivers')}
              className="text-xs text-gray-400 hover:text-white flex items-center space-x-1"
            >
              <span>View all 22 drivers</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center space-x-4 mb-4">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
              style={{ background: featuredDriver.avatarGradient }}
            >
              🏎️
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-racing font-bold text-white">{featuredDriver.name}</h3>
                <span className="text-xs font-mono font-bold text-amber-400">#{featuredDriver.number}</span>
              </div>
              <p className="text-xs text-gray-400">{featuredDriver.team} • {featuredDriver.nationality}</p>
            </div>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed italic mb-4">
            "{featuredDriver.quote}"
          </p>

          <div className="grid grid-cols-3 gap-2 p-3 bg-black/30 rounded-xl border border-white/5 text-center">
            <div>
              <div className="text-[10px] text-gray-500 font-telemetry">RACE WINS</div>
              <div className="text-sm font-racing font-bold text-white">{featuredDriver.raceWins}</div>
            </div>
            <div>
              <div className="text-[10px] text-gray-500 font-telemetry">PODIUMS</div>
              <div className="text-sm font-racing font-bold text-white">{featuredDriver.podiums}</div>
            </div>
            <div>
              <div className="text-[10px] text-gray-500 font-telemetry">POLE POSITIONS</div>
              <div className="text-sm font-racing font-bold text-white">{featuredDriver.polePositions}</div>
            </div>
          </div>

          <button
            onClick={() => navigateTo('drivers', featuredDriver)}
            className="w-full mt-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-200 transition-colors"
          >
            Driver Telemetry & Head-to-Head
          </button>
        </div>

        {/* Circuit of the Week */}
        <div className="glass-panel rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-racing font-bold text-red-500 tracking-wider">
              CIRCUIT OF THE WEEK
            </span>
            <button
              onClick={() => navigateTo('trackmind')}
              className="text-xs text-gray-400 hover:text-white flex items-center space-x-1"
            >
              <span>View all 24 circuits</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-racing font-bold text-white">{featuredCircuit.name}</h3>
              <span className="text-sm">{featuredCircuit.flag}</span>
            </div>
            <p className="text-xs text-gray-400 mb-3">{featuredCircuit.characteristics}</p>

            <div className="p-3 bg-black/30 rounded-xl border border-white/5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Lap Record:</span>
                <span className="font-mono text-gray-200 font-bold">{featuredCircuit.lapRecord.time} ({featuredCircuit.lapRecord.driver})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Difficulty Rating:</span>
                <span className="text-red-400 font-semibold">{featuredCircuit.difficulty}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={() => navigateTo('trackmind', featuredCircuit)}
              className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-200 transition-colors"
            >
              Start Track Quiz
            </button>
            <button
              onClick={() => {
                f1Audio.playGearShift();
                setActivePage('carstudio');
              }}
              className="py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-xs font-semibold text-red-400 transition-colors"
            >
              Livery Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
