import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Flag, Trophy, Shield, Sparkles } from 'lucide-react';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';
import { getNextRace } from '../data/raceCalendar';
import { calculateSeasonStats } from '../services/predictionService';

export default function Navbar({ activePage, setActivePage }) {
  const [soundOn, setSoundOn] = useState(storageService.get('soundEnabled', true));
  const [profile, setProfile] = useState(storageService.get('userProfile', { nickname: 'ApexDriver_01' }));
  const [stats, setStats] = useState(calculateSeasonStats(storageService.getPredictions()));
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  const nextRace = getNextRace();

  useEffect(() => {
    const updateCountdown = () => {
      if (!nextRace?.date) return;
      const target = new Date(nextRace.date).getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / 1000 / 60) % 60),
        secs: Math.floor((diff / 1000) % 60)
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [nextRace]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    storageService.set('soundEnabled', next);
    if (next) f1Audio.playClick();
  };

  return (
    <header className="h-16 border-b border-white/10 glass-panel px-4 lg:px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Brand & Page Context */}
      <div className="flex items-center space-x-3">
        <button 
          onClick={() => { f1Audio.playClick(); setActivePage('dashboard'); }}
          className="flex items-center space-x-2 text-left group"
        >
          <div className="w-8 h-8 rounded bg-gradient-to-br from-red-600 to-blue-600 flex items-center justify-center font-racing font-black text-sm text-white shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
            APX
          </div>
          <div>
            <div className="font-racing font-extrabold text-sm tracking-wider text-white flex items-center space-x-1.5">
              <span>APEXLAB</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600/20 text-red-400 border border-red-500/30">2026</span>
            </div>
            <div className="text-[10px] text-gray-400 font-telemetry tracking-widest hidden sm:block">
              THE ULTIMATE F1 EXPERIENCE
            </div>
          </div>
        </button>
      </div>

      {/* Center Grand Prix Countdown Ticker */}
      <div className="hidden md:flex items-center space-x-3 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-telemetry">
        <Flag className="w-3.5 h-3.5 text-red-500 animate-pulse" />
        <span className="text-gray-400">NEXT GP:</span>
        <span className="text-white font-semibold">{nextRace?.name?.split(' ')[0] || 'Australia'}</span>
        <div className="flex items-center space-x-1 text-red-400 font-mono font-bold tracking-wider">
          <span>{countdown.days}D</span>:
          <span>{String(countdown.hours).padStart(2, '0')}H</span>:
          <span>{String(countdown.mins).padStart(2, '0')}M</span>:
          <span>{String(countdown.secs).padStart(2, '0')}S</span>
        </div>
      </div>

      {/* Right User Bar */}
      <div className="flex items-center space-x-3">
        {/* Total Challenge Points Badge */}
        <button 
          onClick={() => { f1Audio.playClick(); setActivePage('challenges'); }}
          className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs hover:bg-yellow-500/20 transition-colors"
        >
          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
          <span className="font-racing font-bold">{stats.totalPoints}</span>
          <span className="text-[10px] text-yellow-500/80">PTS</span>
        </button>

        {/* Audio Mute / Unmute */}
        <button
          onClick={toggleSound}
          title={soundOn ? 'Mute engine audio' : 'Enable engine audio'}
          className={`p-2 rounded-lg border transition-colors ${
            soundOn ? 'bg-red-600/10 border-red-500/30 text-red-400' : 'bg-white/5 border-white/10 text-gray-500 hover:text-white'
          }`}
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Profile Pill */}
        <button 
          onClick={() => { f1Audio.playClick(); setActivePage('settings'); }}
          className="flex items-center space-x-2 pl-2 pr-3 py-1 rounded-full bg-white/5 border border-white/10 hover:border-red-500/50 transition-colors"
        >
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-red-600 flex items-center justify-center text-[10px] font-bold text-white">
            {profile.nickname?.[0]?.toUpperCase() || 'A'}
          </div>
          <span className="text-xs font-semibold text-gray-200 hidden lg:inline">{profile.nickname}</span>
        </button>
      </div>
    </header>
  );
}
