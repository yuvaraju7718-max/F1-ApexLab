import React, { useState, useEffect, useRef } from 'react';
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
  Wind,
  ChevronDown,
  Shield,
  Timer,
  Activity,
  BatteryCharging
} from 'lucide-react';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';
import { getNextRace } from '../data/raceCalendar';
import { calculateSeasonStats } from '../services/predictionService';
import { IconButton } from './ui/Button';
import { Badge } from './ui/Card';

const ENGINEERING_ITEMS = [
  {
    id: 'techlab',
    type: 'page',
    label: 'Tech Lab',
    desc: 'Power unit, Venturi aero, tyres & specs',
    icon: Cpu
  },
  {
    id: 'aerolab',
    type: 'page',
    label: 'Aero & DRS Lab',
    desc: 'Interactive DRS flap, speed & flow lab',
    icon: Wind
  },
  {
    id: 'powerunitlab',
    type: 'page',
    label: 'Power Unit Lab',
    desc: 'Hybrid MGU-K/H energy recovery & SoC',
    icon: BatteryCharging
  },
  {
    id: 'telemetrylab',
    type: 'page',
    label: 'Telemetry Lab',
    desc: 'Simulated speed, pedals, gear & lap map',
    icon: Activity
  },
  {
    id: 'explorer',
    type: 'studio',
    studioMode: 'explore',
    label: 'Component Explorer',
    desc: 'Click & inspect 10 W14 3D components',
    icon: Compass
  },
  {
    id: 'teamgarage',
    type: 'studio',
    studioMode: 'customize',
    focusSection: 'team-garage',
    label: 'Team Garage',
    desc: 'Switch 6 constructor concept liveries',
    icon: Shield
  }
];

const RACING_ITEMS = [
  {
    id: 'trackmind',
    type: 'page',
    label: 'TrackMind',
    desc: '24 circuits, DRS maps & track quizzes',
    icon: Compass
  },
  {
    id: 'strategylab',
    type: 'page',
    label: 'Strategy Lab',
    desc: 'Tyre compounds, wear curves & pit stops',
    icon: Timer
  },
  {
    id: 'raceweekend',
    type: 'page',
    label: 'Race Weekend Lab',
    desc: 'FP1-3, Q1-Q3 qualifying, flags & stewarding',
    icon: Flag
  },
  {
    id: 'drivers',
    type: 'page',
    label: '2026 Drivers',
    desc: 'Driver stats, telemetry & comparisons',
    icon: Users
  }
];

export default function Navbar({ activePage, setActivePage, onOpenCarStudioMode }) {
  const [soundOn, setSoundOn] = useState(storageService.get('soundEnabled', true));
  const [stats] = useState(() => calculateSeasonStats(storageService.getPredictions()));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const navRef = useRef(null);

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

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    storageService.set('soundEnabled', next);
    if (next) f1Audio.playClick();
  };

  const handleNav = (pageId) => {
    f1Audio.playClick();
    setOpenMenu(null);
    setMobileMenuOpen(false);
    setActivePage(pageId);
  };

  const handleDropdownSelect = (item) => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    if (item.type === 'studio' && onOpenCarStudioMode) {
      onOpenCarStudioMode({
        studioMode: item.studioMode,
        focusSection: item.focusSection || null
      });
      return;
    }
    f1Audio.playClick();
    setActivePage(item.id);
  };

  const isEngineeringActive =
    activePage === 'techlab' ||
    activePage === 'aerolab' ||
    activePage === 'telemetrylab' ||
    activePage === 'powerunitlab';
  const isRacingActive =
    activePage === 'trackmind' ||
    activePage === 'drivers' ||
    activePage === 'strategylab' ||
    activePage === 'raceweekend';

  return (
    <header className="apx-navbar" ref={navRef}>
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

        {/* Grouped Desktop Navigation */}
        <nav className="apx-nav-links" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`apx-nav-link ${activePage === 'dashboard' ? 'apx-nav-link--active' : ''}`.trim()}
          >
            <LayoutDashboard size={14} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenCarStudioMode) {
                setOpenMenu(null);
                onOpenCarStudioMode({ studioMode: 'customize' });
              } else {
                handleNav('carstudio');
              }
            }}
            className={`apx-nav-link ${activePage === 'carstudio' ? 'apx-nav-link--active' : ''}`.trim()}
          >
            <Palette size={14} />
            <span>Car Studio</span>
            <Badge variant="cyan">3D</Badge>
          </button>

          {/* Grouped Engineering Dropdown */}
          <div className="apx-nav-group">
            <button
              type="button"
              aria-expanded={openMenu === 'engineering'}
              onClick={() => {
                f1Audio.playClick();
                setOpenMenu(openMenu === 'engineering' ? null : 'engineering');
              }}
              className={`apx-nav-link ${isEngineeringActive ? 'apx-nav-link--active' : ''}`.trim()}
            >
              <Cpu size={14} />
              <span>Engineering</span>
              <ChevronDown
                size={13}
                className={`apx-nav-caret ${openMenu === 'engineering' ? 'is-open' : ''}`.trim()}
              />
            </button>

            {openMenu === 'engineering' && (
              <div className="apx-nav-dropdown apx-fade-in" role="menu" aria-label="Engineering modules">
                <div className="apx-nav-dropdown__header">Design &amp; Engineering</div>
                {ENGINEERING_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isItemActive = item.type === 'page' && activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleDropdownSelect(item)}
                      className={`apx-nav-drop-item ${isItemActive ? 'is-active' : ''}`.trim()}
                    >
                      <Icon size={15} style={{ color: isItemActive ? 'var(--accent-cyan)' : 'var(--text-secondary)', flexShrink: 0 }} />
                      <div className="apx-nav-drop-item__copy">
                        <span className="apx-nav-drop-item__title">{item.label}</span>
                        <span className="apx-nav-drop-item__desc">{item.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Grouped Racing & Strategy Dropdown */}
          <div className="apx-nav-group">
            <button
              type="button"
              aria-expanded={openMenu === 'racing'}
              onClick={() => {
                f1Audio.playClick();
                setOpenMenu(openMenu === 'racing' ? null : 'racing');
              }}
              className={`apx-nav-link ${isRacingActive ? 'apx-nav-link--active' : ''}`.trim()}
            >
              <Compass size={14} />
              <span>Racing</span>
              <ChevronDown
                size={13}
                className={`apx-nav-caret ${openMenu === 'racing' ? 'is-open' : ''}`.trim()}
              />
            </button>

            {openMenu === 'racing' && (
              <div className="apx-nav-dropdown apx-fade-in" role="menu" aria-label="Racing modules">
                <div className="apx-nav-dropdown__header">Tracks &amp; Drivers</div>
                {RACING_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isItemActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleDropdownSelect(item)}
                      className={`apx-nav-drop-item ${isItemActive ? 'is-active' : ''}`.trim()}
                    >
                      <Icon size={15} style={{ color: isItemActive ? 'var(--accent-cyan)' : 'var(--text-secondary)', flexShrink: 0 }} />
                      <div className="apx-nav-drop-item__copy">
                        <span className="apx-nav-drop-item__title">{item.label}</span>
                        <span className="apx-nav-drop-item__desc">{item.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('challenges')}
            className={`apx-nav-link ${activePage === 'challenges' ? 'apx-nav-link--active' : ''}`.trim()}
          >
            <Target size={14} />
            <span>GridPredict</span>
            <Badge variant="red" live>LIVE</Badge>
          </button>

          <button
            type="button"
            onClick={() => handleNav('garage')}
            className={`apx-nav-link ${activePage === 'garage' ? 'apx-nav-link--active' : ''}`.trim()}
          >
            <Warehouse size={14} />
            <span>My Garage</span>
          </button>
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
            onClick={() => {
              setOpenMenu(null);
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </IconButton>
        </div>
      </div>

      {/* Grouped Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="apx-mobile-drawer apx-fade-in">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`apx-mobile-link ${activePage === 'dashboard' ? 'apx-mobile-link--active' : ''}`.trim()}
          >
            <span className="apx-row">
              <LayoutDashboard size={16} style={{ color: activePage === 'dashboard' ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
              <span>Dashboard</span>
            </span>
          </button>

          <div className="apx-mobile-group-label">Design &amp; Engineering</div>
          <button
            type="button"
            onClick={() => handleDropdownSelect({ type: 'studio', studioMode: 'customize' })}
            className={`apx-mobile-link ${activePage === 'carstudio' ? 'apx-mobile-link--active' : ''}`.trim()}
          >
            <span className="apx-row">
              <Palette size={16} style={{ color: activePage === 'carstudio' ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
              <span>3D Car Studio</span>
            </span>
            <Badge variant="cyan">3D</Badge>
          </button>
          {ENGINEERING_ITEMS.map((item) => {
            const Icon = item.icon;
            const isItemActive = item.type === 'page' && activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleDropdownSelect(item)}
                className={`apx-mobile-link ${isItemActive ? 'apx-mobile-link--active' : ''}`.trim()}
              >
                <span className="apx-row">
                  <Icon size={16} style={{ color: isItemActive ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}

          <div className="apx-mobile-group-label">Racing &amp; Strategy</div>
          {RACING_ITEMS.map((item) => {
            const Icon = item.icon;
            const isItemActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleDropdownSelect(item)}
                className={`apx-mobile-link ${isItemActive ? 'apx-mobile-link--active' : ''}`.trim()}
              >
                <span className="apx-row">
                  <Icon size={16} style={{ color: isItemActive ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('challenges')}
            className={`apx-mobile-link ${activePage === 'challenges' ? 'apx-mobile-link--active' : ''}`.trim()}
          >
            <span className="apx-row">
              <Target size={16} style={{ color: activePage === 'challenges' ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
              <span>GridPredict &amp; Challenges</span>
            </span>
            <Badge variant="red">LIVE</Badge>
          </button>

          <div className="apx-mobile-group-label">Personal Garage</div>
          <button
            type="button"
            onClick={() => handleNav('garage')}
            className={`apx-mobile-link ${activePage === 'garage' ? 'apx-mobile-link--active' : ''}`.trim()}
          >
            <span className="apx-row">
              <Warehouse size={16} style={{ color: activePage === 'garage' ? 'var(--accent-red)' : 'var(--text-secondary)' }} />
              <span>My Garage</span>
            </span>
          </button>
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
      )}
    </header>
  );
}
