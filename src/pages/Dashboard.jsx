import React, { useState } from 'react';
import { 
  Palette, 
  Target, 
  Compass, 
  Trophy, 
  Users, 
  Flame, 
  ArrowRight, 
  Calendar,
  Clock,
  HardHat,
  ChevronRight,
  Shield,
  Zap,
  Flag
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
  const [unlockedAchievements] = useState(storageService.getUnlockedAchievements());
  const [stats] = useState(calculateSeasonStats(storageService.getPredictions()));

  const nextRace = getNextRace();
  const nextCircuit = getCircuitById(nextRace?.circuitId);
  const featuredDriver = getDriverById('norris');
  const featuredCircuit = getCircuitById('spa');

  const navigateTo = (page, data = null) => {
    f1Audio.playClick();
    if (page === 'drivers' && data) setSelectedDriver(data);
    if (page === 'trackmind' && data) setSelectedCircuit(data);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel-elevated border border-white/10 p-8 sm:p-12 bg-gradient-to-r from-red-950/40 via-zinc-900 to-blue-950/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-xs font-telemetry text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span>OFFICIAL 2026 FORMULA 1 VIRTUAL PADDOCK</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-racing font-black text-white tracking-wide leading-tight">
              ENGINEER YOUR LEGACY.
            </h1>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Step into the 3D car design studio, explore all 24 Grand Prix circuits, and submit your official race predictions.
            </p>

            {/* Quick Action CTA Buttons */}
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => navigateTo('carstudio')}
                className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs tracking-wider shadow-xl shadow-red-950/50 transition-all hover:scale-105"
              >
                <Palette className="w-4 h-4" />
                <span>LAUNCH 3D CAR STUDIO</span>
              </button>

              <button
                onClick={() => navigateTo('challenges')}
                className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-racing font-bold text-xs tracking-wider transition-colors"
              >
                <Target className="w-4 h-4 text-amber-400" />
                <span>PREDICT NEXT GP</span>
              </button>

              <button
                onClick={() => navigateTo('drivers')}
                className="flex items-center space-x-2 px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white font-racing font-bold text-xs transition-colors"
              >
                <Users className="w-4 h-4" />
                <span>2026 DRIVERS</span>
              </button>
            </div>
          </div>

          {/* Quick Active Car Avatar */}
          <div className="hidden lg:flex flex-col items-center justify-center p-6 rounded-2xl bg-black/40 border border-white/10 w-72 text-center shrink-0">
            <div className="text-6xl mb-3 filter drop-shadow">🏎️</div>
            <div className="text-sm font-racing font-bold text-white">
              {savedCars[0]?.name || 'Oracle RB26 Aero-Spec'}
            </div>
            <div className="text-xs text-amber-400 font-mono mt-1">
              {savedCars[0]?.customName || 'APX-RB26'} • #{savedCars[0]?.driverNumber || 1}
            </div>
            <button
              onClick={() => navigateTo('carstudio')}
              className="mt-4 w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-gray-200 transition-colors"
            >
              Open in 3D Studio
            </button>
          </div>
        </div>
      </div>

      {/* 4 Clean Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-telemetry text-gray-400">CHALLENGE POINTS</div>
            <div className="text-2xl font-racing font-bold text-white mt-0.5">{stats.totalPoints} PTS</div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-telemetry text-gray-400">WIN ACCURACY</div>
            <div className="text-2xl font-racing font-bold text-emerald-400 mt-0.5">{stats.winAccuracy}%</div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-telemetry text-gray-400">LONGEST STREAK</div>
            <div className="text-2xl font-racing font-bold text-red-400 mt-0.5">{stats.longestStreak} RACES</div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-telemetry text-gray-400">ACHIEVEMENTS</div>
            <div className="text-2xl font-racing font-bold text-white mt-0.5">
              {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Showcase: Upcoming GP & Driver Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Next Grand Prix Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col justify-between space-y-6">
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

            <h2 className="text-2xl font-racing font-bold text-white">{nextCircuit?.name}</h2>
            <p className="text-xs text-gray-400 mt-1">
              {nextCircuit?.location}, {nextCircuit?.country} • {nextCircuit?.circuitLengthKm} km • {nextCircuit?.corners} Corners
            </p>

            {/* Circuit Outline */}
            <div className="h-44 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-center p-4 relative overflow-hidden my-4">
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
              <span>Explore circuit guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigateTo('challenges')}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs transition-colors flex items-center space-x-2 shadow-lg shadow-red-950/40"
            >
              <span>Submit Prediction</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Featured Driver Spotlight */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-racing font-bold text-amber-400 tracking-wider">
                FEATURED DRIVER SPOTLIGHT
              </span>
              <button
                onClick={() => navigateTo('drivers')}
                className="text-xs text-gray-400 hover:text-white flex items-center space-x-1"
              >
                <span>All 22 Drivers</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center space-x-4 mb-4">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-xl shrink-0"
                style={{ background: featuredDriver.avatarGradient }}
              >
                🏎️
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-racing font-bold text-white">{featuredDriver.name}</h3>
                  <span className="text-sm font-mono font-bold text-amber-400">#{featuredDriver.number}</span>
                </div>
                <p className="text-xs text-gray-400">{featuredDriver.team} • {featuredDriver.nationality} {featuredDriver.flag}</p>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed italic mb-4">
              "{featuredDriver.quote}"
            </p>

            <div className="grid grid-cols-3 gap-3 p-4 bg-black/40 rounded-2xl border border-white/5 text-center">
              <div>
                <div className="text-[10px] text-gray-500 font-telemetry">WINS</div>
                <div className="text-lg font-racing font-bold text-white">{featuredDriver.raceWins}</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-telemetry">PODIUMS</div>
                <div className="text-lg font-racing font-bold text-white">{featuredDriver.podiums}</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-telemetry">POLES</div>
                <div className="text-lg font-racing font-bold text-white">{featuredDriver.polePositions}</div>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigateTo('drivers', featuredDriver)}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-racing font-bold text-gray-200 transition-colors"
          >
            VIEW DRIVER TELEMETRY & HEAD-TO-HEAD
          </button>
        </div>
      </div>
    </div>
  );
}
