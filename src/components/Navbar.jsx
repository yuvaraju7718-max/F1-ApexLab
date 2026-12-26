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
  Compass,
  Target,
  Warehouse,
  LayoutDashboard,
  Cpu,
  Wind
} from 'lucide-react';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';
import { getNextRace } from '../data/raceCalendar';
import { calculateSeasonStats } from '../services/predictionService';
import { IconButton } from './ui/Button';
import { Badge } from './ui/Card';

const NAV_LINKS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'carstudio', label: 'Car Studio', icon: Palette, badge: '3D', badgeTone: 'cyan' },
  { id: 'techlab', label: 'Tech Lab', icon: Cpu },
  { id: 'aerolab', label: 'Aero Lab', icon: Wind },
  { id: 'drivers', label: 'Drivers', icon: Users },
  { id: 'trackmind', label: 'Tracks', icon: Compass },
  { id: 'challenges', label: 'GridPredict', icon: Target, badge: 'LIVE', badgeTone: 'red' },
  { id: 'garage', label: 'My Garage', icon: Warehouse }
];

export default function Navbar({ activePage, setActivePage }) {
  const [soundOn, setSoundOn] = useState(storageService.get('soundEnabled', true));
  const [stats] = useState(() => calculateSeasonStats(storageService.getPredictions()));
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
    <header className="apx-navbar">
      <div className="apx-navbar-inner">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="apx-brand"
        >
          <div className="apx-brand-mark">APX</div>
          <div>
            <div className="apx-brand-name">
              <span>APEXLAB</span>
              <span className="apx-brand-badge"><Badge variant="red">F1</Badge></span>
            </div>
            <div className="apx-brand-sub">2026 Paddock Suite</div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="apx-nav-links" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`apx-nav-link ${isActive ? 'apx-nav-link--active' : ''}`.trim()}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <Badge variant={link.badgeTone} live={link.badge === 'LIVE'}>
                    {link.badge}
                  </Badge>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Utilities */}
        <div className="apx-nav-actions">
          <div className="apx-countdown-pill" title={nextRace?.name}>
            <Flag size={14} style={{ color: 'var(--accent-red)' }} />
            <span className="font-mono">
              {countdown.days}D {String(countdown.hours).padStart(2, '0')}H
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleNav('challenges')}
            className="apx-points-pill"
          >
            <Trophy size={14} />
            <span className="font-racing">{stats.totalPoints}</span>
            <span className="apx-muted apx-points-label" style={{ color: '#f59e0b' }}>PTS</span>
          </button>

          <IconButton
            className="apx-nav-desktop-util"
            onClick={toggleSound}
            active={soundOn}
            title={soundOn ? 'Mute engine audio' : 'Enable engine audio'}
            aria-label={soundOn ? 'Mute engine audio' : 'Enable engine audio'}
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </IconButton>

          <IconButton
            className="apx-nav-desktop-util"
            onClick={() => handleNav('settings')}
            active={activePage === 'settings'}
            title="Settings & Accessibility"
            aria-label="Settings and accessibility"
          >
            <SettingsIcon size={16} />
          </IconButton>

          <IconButton
            className="apx-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </IconButton>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="apx-mobile-drawer apx-fade-in">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`apx-mobile-link ${isActive ? 'apx-mobile-link--active' : ''}`.trim()}
              >
                <span className="apx-row">
                  <Icon size={16} style={{ color: isActive ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
                  <span>{link.label}</span>
                </span>
                {link.badge && <Badge variant={link.badgeTone}>{link.badge}</Badge>}
              </button>
            );
          })}

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 8, marginTop: 4 }} className="apx-stack-sm">
            <button
              type="button"
              onClick={() => handleNav('settings')}
              className={`apx-mobile-link ${activePage === 'settings' ? 'apx-mobile-link--active' : ''}`.trim()}
            >
              <span className="apx-row">
                <SettingsIcon size={16} style={{ color: activePage === 'settings' ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
                <span>Settings</span>
              </span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="apx-mobile-link"
            >
              <span className="apx-row">
                {soundOn ? <Volume2 size={16} style={{ color: 'var(--accent-red)' }} /> : <VolumeX size={16} />}
                <span>{soundOn ? 'Engine Audio: On' : 'Engine Audio: Muted'}</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
