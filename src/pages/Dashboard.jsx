import React, { useState } from 'react';
import {
  Palette,
  Target,
  Trophy,
  Users,
  Flame,
  ArrowRight,
  Calendar,
  ChevronRight,
  Shield,
  Compass,
  Warehouse,
  Cpu,
  Wind
} from 'lucide-react';
import { getDriverById } from '../data/drivers';
import { getTeamById } from '../data/teams';
import { getCircuitById } from '../data/circuits';
import { getNextRace } from '../data/raceCalendar';
import { ACHIEVEMENTS } from '../data/achievements';
import { storageService } from '../services/storageService';
import { calculateSeasonStats } from '../services/predictionService';
import { f1Audio } from '../utils/audio';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { F1CarEmblem, DriverNumberCrest } from '../components/ui/MotorsportVisuals';

export default function Dashboard({ setActivePage, setSelectedDriver, setSelectedCircuit }) {
  const [savedCars] = useState(storageService.getSavedCars());
  const [unlockedAchievements] = useState(storageService.getUnlockedAchievements());
  const [stats] = useState(calculateSeasonStats(storageService.getPredictions()));

  const nextRace = getNextRace();
  const nextCircuit = getCircuitById(nextRace?.circuitId);
  const featuredDriver = getDriverById('norris');
  const featuredTeam = getTeamById(featuredDriver.teamId);

  const navigateTo = (page, data = null) => {
    f1Audio.playClick();
    if (page === 'drivers' && data) setSelectedDriver(data);
    if (page === 'trackmind' && data) setSelectedCircuit(data);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="apx-page apx-fade-in">
      {/* Hero Welcome Banner */}
      <section className="apx-hero">
        <div className="apx-hero-grid">
          <div className="apx-hero-copy">
            <Badge variant="red" live>
              <span>Official 2026 Formula 1 Virtual Paddock</span>
            </Badge>

            <h1 className="apx-hero-title">ENGINEER YOUR LEGACY.</h1>

            <p className="apx-subtitle">
              Step into the 3D car design studio, explore Grand Prix circuits, compare drivers, and submit your official race predictions.
            </p>

            <div className="apx-row-wrap" style={{ paddingTop: 4 }}>
              <Button variant="primary" onClick={() => navigateTo('carstudio')}>
                <Palette size={15} />
                <span>Launch 3D Car Studio</span>
              </Button>

              <Button variant="secondary" onClick={() => navigateTo('challenges')}>
                <Target size={15} style={{ color: 'var(--accent-amber)' }} />
                <span>Predict Next GP</span>
              </Button>

              <Button variant="cyan" onClick={() => navigateTo('drivers')}>
                <Users size={15} />
                <span>2026 Drivers</span>
              </Button>
            </div>
          </div>

          <div className="apx-hero-side">
            <F1CarEmblem
              bodyColor={savedCars[0]?.bodyColor || '#10223d'}
              wingColor={savedCars[0]?.frontWingColor || '#ea1d2d'}
              accentColor={savedCars[0]?.haloColor || '#00d2be'}
              width={136}
            />
            <div>
              <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                {savedCars[0]?.name || 'Mercedes W14 Spec'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', marginTop: 4 }}>
                {savedCars[0]?.customName || 'APX-RB26'} • #{savedCars[0]?.driverNumber || 1}
              </div>
            </div>
            <div className="apx-row" style={{ gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Badge variant="cyan">
                {savedCars[0]?.modelMode === 'procedural' ? 'Procedural' : 'W14 GLB'}
              </Badge>
              <Badge variant="neutral" style={{ textTransform: 'capitalize' }}>
                {savedCars[0]?.paintFinish || 'Matte'}
              </Badge>
            </div>
            <Button variant="secondary" size="sm" fullWidth onClick={() => navigateTo('carstudio')}>
              Open in 3D Studio
            </Button>
          </div>
        </div>
      </section>

      {/* 4 Metric Cards */}
      <section className="apx-grid apx-grid--4">
        <div className="apx-metric-card">
          <div className="apx-metric-icon apx-metric-icon--amber">
            <Trophy size={22} />
          </div>
          <div>
            <div className="apx-metric-label">Challenge Points</div>
            <div className="apx-metric-value">{stats.totalPoints} PTS</div>
          </div>
        </div>

        <div className="apx-metric-card">
          <div className="apx-metric-icon apx-metric-icon--emerald">
            <Target size={22} />
          </div>
          <div>
            <div className="apx-metric-label">Win Accuracy</div>
            <div className="apx-metric-value" style={{ color: '#34d399' }}>{stats.winAccuracy}%</div>
          </div>
        </div>

        <div className="apx-metric-card">
          <div className="apx-metric-icon apx-metric-icon--red">
            <Flame size={22} />
          </div>
          <div>
            <div className="apx-metric-label">Longest Streak</div>
            <div className="apx-metric-value" style={{ color: '#f87171' }}>{stats.longestStreak} RACES</div>
          </div>
        </div>

        <div className="apx-metric-card">
          <div className="apx-metric-icon apx-metric-icon--purple">
            <Shield size={22} />
          </div>
          <div>
            <div className="apx-metric-label">Achievements</div>
            <div className="apx-metric-value">
              {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </div>
          </div>
        </div>
      </section>

      {/* Two Column Showcase: Upcoming GP & Driver Spotlight */}
      <section className="apx-grid apx-grid--2">
        <Card className="apx-stack-md" style={{ justifyContent: 'space-between' }}>
          <div className="apx-stack-md">
            <div className="apx-between">
              <span className="apx-kicker">
                <Calendar size={14} />
                <span>Upcoming Round • {nextRace?.name}</span>
              </span>
              <Badge variant="emerald">Predictions Open</Badge>
            </div>

            <div>
              <h2 className="apx-card-title" style={{ fontSize: '1.25rem' }}>{nextCircuit?.name}</h2>
              <p className="apx-muted" style={{ marginTop: 4 }}>
                {nextCircuit?.location}, {nextCircuit?.country} • {nextCircuit?.circuitLengthKm} km • {nextCircuit?.corners} Corners
              </p>
            </div>

            <div className="apx-track-preview">
              <svg viewBox="0 0 450 400" className="apx-track-svg">
                <path
                  d={nextCircuit?.svgPath}
                  fill="none"
                  stroke="#1f293d"
                  strokeWidth="13"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={nextCircuit?.svgPath}
                  fill="none"
                  stroke="#e10600"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                className="font-telemetry apx-muted"
                style={{ position: 'absolute', top: 10, left: 12 }}
              >
                DRS ZONES: <strong style={{ color: '#fff' }}>{nextCircuit?.drsZones}</strong>
              </span>
              <span
                className="font-telemetry apx-muted"
                style={{ position: 'absolute', bottom: 10, right: 12 }}
              >
                LAP RECORD: <strong style={{ color: '#fff' }}>{nextCircuit?.lapRecord?.time}</strong>
              </span>
            </div>
          </div>

          <div className="apx-between" style={{ paddingTop: 4 }}>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('trackmind', nextCircuit)}>
              <span>Explore circuit guide</span>
              <ArrowRight size={14} />
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigateTo('challenges')}>
              <span>Submit Prediction</span>
              <ArrowRight size={14} />
            </Button>
          </div>
        </Card>

        <Card className="apx-stack-md" style={{ justifyContent: 'space-between' }}>
          <div className="apx-stack-md">
            <div className="apx-between">
              <span className="apx-kicker apx-kicker--cyan">Featured Driver Spotlight</span>
              <Button variant="ghost" size="sm" onClick={() => navigateTo('drivers')}>
                <span>All 22 Drivers</span>
                <ChevronRight size={14} />
              </Button>
            </div>

            <div className="apx-row">
              <DriverNumberCrest
                number={featuredDriver.number}
                teamShort={featuredTeam?.shortName || 'MCL'}
                gradient={featuredDriver.avatarGradient}
                size="lg"
              />
              <div>
                <div className="apx-row" style={{ gap: '8px' }}>
                  <h3 className="apx-card-title" style={{ fontSize: '1.2rem' }}>{featuredDriver.name}</h3>
                  <span className="font-mono" style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>
                    #{featuredDriver.number}
                  </span>
                </div>
                <p className="apx-muted" style={{ marginTop: 3 }}>
                  {featuredDriver.team} • {featuredDriver.nationality} {featuredDriver.flag}
                </p>
              </div>
            </div>

            <p className="apx-quote">"{featuredDriver.quote}"</p>

            <div className="apx-stat-strip">
              <div>
                <div className="apx-stat-strip__label">WINS</div>
                <div className="apx-stat-strip__val">{featuredDriver.raceWins}</div>
              </div>
              <div>
                <div className="apx-stat-strip__label">PODIUMS</div>
                <div className="apx-stat-strip__val">{featuredDriver.podiums}</div>
              </div>
              <div>
                <div className="apx-stat-strip__label">POLES</div>
                <div className="apx-stat-strip__val">{featuredDriver.polePositions}</div>
              </div>
            </div>
          </div>

          <Button variant="secondary" fullWidth onClick={() => navigateTo('drivers', featuredDriver)}>
            View Driver Telemetry & Head-to-Head
          </Button>
        </Card>
      </section>

      {/* Quick Paddock Modules */}
      <section className="apx-grid apx-grid--auto">
        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker">3D Studio</span>
            <Palette size={16} style={{ color: 'var(--accent-red)' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            Mercedes W14 Configurator
          </div>
          <p className="apx-muted">Customize bodywork paint, aero wings, wheel covers &amp; spin simulation.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('carstudio')} style={{ alignSelf: 'flex-start' }}>
            <span>Open Studio</span>
            <ArrowRight size={13} />
          </Button>
        </Card>

        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker apx-kicker--cyan">Engineering</span>
            <Cpu size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            F1 Tech Lab
          </div>
          <p className="apx-muted">Explore Power Unit, Venturi aero, Pirelli 18&quot; tyres &amp; vehicle specs.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('techlab')} style={{ alignSelf: 'flex-start' }}>
            <span>Open Tech Lab</span>
            <ArrowRight size={13} />
          </Button>
        </Card>

        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker apx-kicker--cyan">DRS Simulator</span>
            <Wind size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            Aero &amp; DRS Lab
          </div>
          <p className="apx-muted">Experiment with DRS rear wing states, airflow streamlines &amp; speed scaling.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('aerolab')} style={{ alignSelf: 'flex-start' }}>
            <span>Open Aero Lab</span>
            <ArrowRight size={13} />
          </Button>
        </Card>

        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker apx-kicker--cyan">24 Circuits</span>
            <Compass size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            TrackMind Explorer
          </div>
          <p className="apx-muted">Inspect braking zones, DRS maps, and complete circuit quizzes.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('trackmind')} style={{ alignSelf: 'flex-start' }}>
            <span>Explore Circuits</span>
            <ArrowRight size={13} />
          </Button>
        </Card>

        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker" style={{ color: 'var(--accent-cyan)' }}>22 Profiles</span>
            <Users size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            2026 Drivers Grid
          </div>
          <p className="apx-muted">Compare career race stats, team pairings &amp; signature liveries.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('drivers')} style={{ alignSelf: 'flex-start' }}>
            <span>View Drivers</span>
            <ArrowRight size={13} />
          </Button>
        </Card>

        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker" style={{ color: 'var(--accent-amber)' }}>GridPredict</span>
            <Target size={16} style={{ color: 'var(--accent-amber)' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            Grand Prix Picks
          </div>
          <p className="apx-muted">Predict P1–P3, pole sitter &amp; fastest lap across all 2026 rounds.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('challenges')} style={{ alignSelf: 'flex-start' }}>
            <span>Make Picks</span>
            <ArrowRight size={13} />
          </Button>
        </Card>

        <Card padding="sm" hover className="apx-stack-sm">
          <div className="apx-between">
            <span className="apx-kicker" style={{ color: '#c4b5fd' }}>Repository</span>
            <Warehouse size={16} style={{ color: '#c4b5fd' }} />
          </div>
          <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
            My Garage ({savedCars.length})
          </div>
          <p className="apx-muted">Manage saved cars, favourite drivers &amp; unlocked badges.</p>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('garage')} style={{ alignSelf: 'flex-start' }}>
            <span>Open Garage</span>
            <ArrowRight size={13} />
          </Button>
        </Card>
      </section>
    </div>
  );
}
