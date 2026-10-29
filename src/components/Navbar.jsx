import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Flag, 
  Trophy, 
  Settings as SettingsIcon, 
  Menu, 
  X,
  Palette,
  Users,
  HardHat,
  Compass,
  Target,
  Warehouse,
  LayoutDashboard
} from 'lucide-react';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';
import { getNextRace } from '../data/raceCalendar';
import { calculateSeasonStats } from '../services/predictionService';

const NAV_LINKS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'carstudio', label: 'Car Studio', icon: Palette, badge: '3D' },
  { id: 'drivers', label: 'Drivers', icon: Users },
  { id: 'helmetdesigner', label: 'Helmet Lab', icon: HardHat, badge: '3D' },
  { id: 'trackmind', label: 'Tracks', icon: Compass },
  { id: 'challenges', label: 'GridPredict', icon: Target, badge: 'LIVE' },
  { id: 'garage', label: 'My Garage', icon: Warehouse }
];

export default function Navbar({ activePage, setActivePage }) {
  const [soundOn, setSoundOn] = useState(storageService.get('soundEnabled', true));
  const [profile] = useState(storageService.get('userProfile', { nickname: 'ApexDriver_01' }));
  const [stats, setStats] = useState(calculateSeasonStats(storageService.getPredictions()));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const handleNav = (pageId) => {
    f1Audio.playClick();
    setActivePage(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#08090b]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <button 
          onClick={() => handleNav('dashboard')}
          className="flex items-center space-x-3 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-blue-600 flex items-center justify-center font-racing font-black text-sm text-white shadow-md shadow-red-950/40 group-hover:scale-105 transition-transform">
            APX
          </div>
          <div>
            <div className="font-racing font-black text-base tracking-wider text-white flex items-center space-x-1.5">
              <span>APEXLAB</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600/20 text-red-400 border border-red-500/30">F1</span>
            </div>
            <div className="text-[10px] text-gray-400 font-telemetry tracking-widest hidden sm:block">
              2026 PADDOCK SUITE
            </div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          {NAV_LINKS.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`relative px-3.5 py-2 rounded-xl text-xs font-medium tracking-wide transition-all flex items-center space-x-1.5 ${
                  isActive
                    ? 'text-white bg-white/10 font-bold shadow-sm'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                    link.badge === '3D' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-red-500/20 text-red-400 animate-pulse'
                  }`}>
                    {link.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-red-500 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Utilities */}
        <div className="flex items-center space-x-3">
          {/* Grand Prix Countdown Mini Badge (Desktop) */}
          <div className="hidden xl:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-telemetry text-gray-300">
            <Flag className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span className="text-gray-400 font-mono">
              {countdown.days}D {String(countdown.hours).padStart(2, '0')}H
            </span>
          </div>

          {/* Points Pill */}
          <button 
            onClick={() => handleNav('challenges')}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs hover:bg-yellow-500/20 transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span className="font-racing font-bold">{stats.totalPoints}</span>
            <span className="text-[10px] text-yellow-500/80 hidden sm:inline">PTS</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            title={soundOn ? 'Mute engine audio' : 'Enable engine audio'}
            className={`p-2 rounded-xl border transition-colors ${
              soundOn ? 'bg-red-600/10 border-red-500/30 text-red-400' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Settings */}
          <button
            onClick={() => handleNav('settings')}
            title="Settings & Accessibility"
            className={`p-2 rounded-xl border transition-colors ${
              activePage === 'settings' 
                ? 'bg-white/15 border-white/30 text-white' 
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#08090b]/95 backdrop-blur-xl px-4 py-4 space-y-1 animate-fadeIn">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-red-600/20 text-white border border-red-500/30 font-bold' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-red-500' : 'text-gray-400'}`} />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-white/10 text-gray-300">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
