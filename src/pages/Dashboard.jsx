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
  Wind,
  Car,
  Settings as SettingsIcon,
  Timer,
  Activity,
  BatteryCharging,
  Flag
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

export default function Dashboard({
  setActivePage,
  onOpenCarStudioMode,
  setSelectedDriver,
  setSelectedCircuit
}) {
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

  const openStudio = (opts) => {
    if (onOpenCarStudioMode) {
      onOpenCarStudioMode(opts);
    } else {
      navigateTo('carstudio');
    }
  };

  const latestCar = savedCars[0];

  return (
    <div className="apx-page apx-fade-in">
      {/* 1. Command Center Hero */}
      <section className="apx-hero">
        <div className="apx-hero-grid">
          <div className="apx-hero-copy">
            <Badge variant="red" live>
              <span>Official 2026 Formula 1 Command Center</span>
            </Badge>

            <h1 className="apx-hero-title">ENGINEER YOUR LEGACY.</h1>

            <p className="apx-subtitle">
              Configure the 3D W14 chassis, inspect F1 aerodynamics and hybrid engineering, explore Grand Prix circuits, and compete in GridPredict.
            </p>

            <div className="apx-row-wrap" style={{ paddingTop: 4 }}>
              <Button variant="primary" onClick={() => openStudio({ studioMode: 'customize' })}>
                <Palette size={15} />
                <span>3D Car Studio</span>
              </Button>

              <Button variant="cyan" onClick={() => navigateTo('techlab')}>
                <Cpu size={15} />
                <span>Tech Lab</span>
              </Button>

              <Button variant="secondary" onClick={() => navigateTo('aerolab')}>
                <Wind size={15} style={{ color: 'var(--accent-cyan)' }} />
                <span>Aero &amp; DRS Lab</span>
              </Button>

              <Button variant="secondary" onClick={() => navigateTo('challenges')}>
                <Target size={15} style={{ color: 'var(--accent-amber)' }} />
                <span>Predict Next GP</span>
              </Button>
            </div>
          </div>

          <div className="apx-hero-side">
            <F1CarEmblem
              bodyColor={latestCar?.bodyColor || '#10223d'}
              wingColor={latestCar?.frontWingColor || '#ea1d2d'}
              accentColor={latestCar?.haloColor || '#00d2be'}
              width={136}
            />
            <div>
              <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                {latestCar?.name || 'Mercedes W14 Spec'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', marginTop: 4 }}>
                {latestCar?.customName || 'APX-RB26'} • #{latestCar?.driverNumber || 1}
              </div>
            </div>
            <div className="apx-row" style={{ gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Badge variant="cyan">
                {latestCar?.modelMode === 'procedural' ? 'Procedural' : latestCar?.isConceptLivery ? 'W14 Concept' : 'W14 GLB'}
              </Badge>
              <Badge variant="neutral" style={{ textTransform: 'capitalize' }}>
                {latestCar?.paintFinish || 'Matte'}
              </Badge>
            </div>
            <Button variant="secondary" size="sm" fullWidth onClick={() => openStudio({ studioMode: 'customize' })}>
              Open in 3D Studio
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Upcoming Grand Prix & Race Overview */}
      <section className="apx-stack-md">
        <div className="apx-section-head">
          <div>
            <span className="apx-eyebrow">Race Weekend &amp; Telemetry Overview</span>
            <h2 className="apx-section-title">Upcoming Grand Prix &amp; Driver Watch</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigateTo('challenges')}>
            <span>Live Predictions</span>
            <ArrowRight size={13} />
          </Button>
        </div>

        <div className="apx-grid apx-grid--4">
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
        </div>

        <div className="apx-grid apx-grid--2">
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
                <h3 className="apx-card-title" style={{ fontSize: '1.2rem' }}>{nextCircuit?.name}</h3>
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
              View Driver Telemetry &amp; Head-to-Head
            </Button>
          </Card>
        </div>
      </section>

      {/* 3. Design & Engineering Modules */}
      <section className="apx-stack-md">
        <div className="apx-section-head">
          <div>
            <span className="apx-eyebrow">Design &amp; Engineering</span>
            <h2 className="apx-section-title">3D Studio, Component Breakdown &amp; Physics Labs</h2>
          </div>
        </div>

        {/* Highlighted Core Engineering Suite */}
        <div className="apx-grid apx-grid--auto">
          <Card padding="sm" hover className="apx-module-card apx-module-card--red">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--red"><Palette size={17} /></span>
                <span className="apx-kicker">Flagship 3D</span>
              </div>
              <Badge variant="cyan">W14 GLB</Badge>
            </div>
            <div className="font-racing apx-module-card__title">3D Car Studio</div>
            <p className="apx-muted apx-module-card__desc">
              Customize W14 paint, finishes, wings &amp; wheel covers in real-time 3D.
            </p>
            <Button variant="primary" size="sm" onClick={() => openStudio({ studioMode: 'customize' })} style={{ alignSelf: 'flex-start' }}>
              <span>Launch Studio</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--cyan"><Cpu size={17} /></span>
                <span className="apx-kicker apx-kicker--cyan">Engineering</span>
              </div>
              <Badge variant="neutral">5 Systems</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Tech Lab</div>
            <p className="apx-muted apx-module-card__desc">
              Explore 1.6L hybrid power unit, Venturi aero, Pirelli tyres &amp; FIA specs.
            </p>
            <Button variant="cyan" size="sm" onClick={() => navigateTo('techlab')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Tech Lab</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--cyan"><Wind size={17} /></span>
                <span className="apx-kicker apx-kicker--cyan">DRS Simulator</span>
              </div>
              <Badge variant="amber">Interactive</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Aero &amp; DRS Lab</div>
            <p className="apx-muted apx-module-card__desc">
              Test DRS rear wing states, speed scaling &amp; Venturi airflow physics.
            </p>
            <Button variant="cyan" size="sm" onClick={() => navigateTo('aerolab')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Aero Lab</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--purple">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--purple"><BatteryCharging size={17} /></span>
                <span className="apx-kicker" style={{ color: '#c4b5fd' }}>Hybrid Systems</span>
              </div>
              <Badge variant="cyan">2022 vs 2026</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Power Unit Lab</div>
            <p className="apx-muted apx-module-card__desc">
              Compare 2022–2025 vs. 2026 architectures and simulate MGU-K energy recovery.
            </p>
            <Button variant="cyan" size="sm" onClick={() => navigateTo('powerunitlab')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Power Unit Lab</span>
              <ArrowRight size={13} />
            </Button>
          </Card>
        </div>

        {/* Integrated Car Studio & Analysis Tools */}
        <div className="apx-grid apx-grid--3">
          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--cyan"><Compass size={17} /></span>
                <span className="apx-kicker apx-kicker--cyan">3D Breakdown</span>
              </div>
              <Badge variant="cyan">10 Parts</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Component Explorer</div>
            <p className="apx-muted apx-module-card__desc">
              Click any wing, wheel, halo, or sidepod directly on the 3D car to inspect.
            </p>
            <Button variant="ghost" size="sm" onClick={() => openStudio({ studioMode: 'explore' })} style={{ alignSelf: 'flex-start' }}>
              <span>Inspect Components</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--amber">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--amber"><Shield size={17} /></span>
                <span className="apx-kicker" style={{ color: 'var(--accent-amber)' }}>Constructors</span>
              </div>
              <Badge variant="amber">6 Teams</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Team Garage</div>
            <p className="apx-muted apx-module-card__desc">
              Switch between Mercedes W14 and five W14-based constructor concepts.
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openStudio({ studioMode: 'customize', focusSection: 'team-garage' })}
              style={{ alignSelf: 'flex-start' }}
            >
              <span>Select Constructor</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <div className="apx-row" style={{ gap: '8px' }}>
                <span className="apx-module-icon apx-module-icon--cyan"><Activity size={17} /></span>
                <span className="apx-kicker apx-kicker--cyan">Lap Analysis</span>
              </div>
              <Badge variant="cyan">Interactive</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Telemetry Lab</div>
            <p className="apx-muted apx-module-card__desc">
              Analyze synchronized speed, throttle, brake &amp; gear traces across a simulated lap.
            </p>
            <Button variant="cyan" size="sm" onClick={() => navigateTo('telemetrylab')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Telemetry Lab</span>
              <ArrowRight size={13} />
            </Button>
          </Card>
        </div>
      </section>

      {/* 4. Racing & Strategy Modules */}
      <section className="apx-stack-md">
        <div className="apx-section-head">
          <div>
            <span className="apx-eyebrow">Racing &amp; Strategy</span>
            <h2 className="apx-section-title">Circuits, Drivers &amp; Live Championship Picks</h2>
          </div>
        </div>

        <div className="apx-grid apx-grid--auto">
          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--cyan"><Compass size={17} /></span>
              <Badge variant="neutral">24 Circuits</Badge>
            </div>
            <div className="font-racing apx-module-card__title">TrackMind</div>
            <p className="apx-muted apx-module-card__desc">
              Study braking zones, DRS layouts, lap records &amp; circuit quizzes.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('trackmind')} style={{ alignSelf: 'flex-start' }}>
              <span>Explore Circuits</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--cyan"><Timer size={17} /></span>
              <Badge variant="cyan">Simulator</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Strategy Lab</div>
            <p className="apx-muted apx-module-card__desc">
              Simulate dry tyre compounds, wear curves &amp; pit-stop stint windows.
            </p>
            <Button variant="cyan" size="sm" onClick={() => navigateTo('strategylab')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Strategy Lab</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--amber">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--amber"><Flag size={17} /></span>
              <Badge variant="amber">Simulated</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Race Weekend Lab</div>
            <p className="apx-muted apx-module-card__desc">
              Explore FP1–Race schedule, Q1–Q3 knockouts, FIA flags &amp; race incidents.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('raceweekend')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Race Weekend</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--red">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--red"><Target size={17} /></span>
              <Badge variant="red" live>LIVE</Badge>
            </div>
            <div className="font-racing apx-module-card__title">GridPredict</div>
            <p className="apx-muted apx-module-card__desc">
              Pick P1–P3 podium finishers, pole position &amp; fastest lap each GP.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('challenges')} style={{ alignSelf: 'flex-start' }}>
              <span>Submit Picks</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--amber">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--amber"><Trophy size={17} /></span>
              <Badge variant="amber">{stats.totalPoints} PTS</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Challenges</div>
            <p className="apx-muted apx-module-card__desc">
              Track season scoring accuracy, race streaks &amp; paddock milestones.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('challenges')} style={{ alignSelf: 'flex-start' }}>
              <span>View Standings</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--cyan"><Users size={17} /></span>
              <Badge variant="neutral">22 Drivers</Badge>
            </div>
            <div className="font-racing apx-module-card__title">2026 Drivers</div>
            <p className="apx-muted apx-module-card__desc">
              Compare career wins, podiums, poles &amp; head-to-head driver specs.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('drivers')} style={{ alignSelf: 'flex-start' }}>
              <span>Compare Grid</span>
              <ArrowRight size={13} />
            </Button>
          </Card>
        </div>
      </section>

      {/* 5. Personal Garage & Progress */}
      <section className="apx-stack-md">
        <div className="apx-section-head">
          <div>
            <span className="apx-eyebrow">Personal Garage</span>
            <h2 className="apx-section-title">Saved Builds, Repository &amp; Preferences</h2>
          </div>
        </div>

        <div className="apx-grid apx-grid--3">
          <Card padding="sm" hover className="apx-module-card apx-module-card--purple">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--purple"><Warehouse size={17} /></span>
              <Badge variant="neutral">{unlockedAchievements.length}/{ACHIEVEMENTS.length} Badges</Badge>
            </div>
            <div className="font-racing apx-module-card__title">My Garage</div>
            <p className="apx-muted apx-module-card__desc">
              Browse favourite drivers, circuits, prediction logs &amp; achievement badges.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('garage')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Repository</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--cyan">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--cyan"><Car size={17} /></span>
              <Badge variant="cyan">{savedCars.length} Saved</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Saved Builds</div>
            <p className="apx-muted apx-module-card__desc">
              Re-open, duplicate, or export custom 3D car builds saved locally.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('garage')} style={{ alignSelf: 'flex-start' }}>
              <span>Manage Builds</span>
              <ArrowRight size={13} />
            </Button>
          </Card>

          <Card padding="sm" hover className="apx-module-card apx-module-card--slate">
            <div className="apx-between">
              <span className="apx-module-icon apx-module-icon--slate"><SettingsIcon size={17} /></span>
              <Badge variant="neutral">Preferences</Badge>
            </div>
            <div className="font-racing apx-module-card__title">Settings</div>
            <p className="apx-muted apx-module-card__desc">
              Configure engine audio, intro playback, reduced motion &amp; data backups.
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('settings')} style={{ alignSelf: 'flex-start' }}>
              <span>Open Settings</span>
              <ArrowRight size={13} />
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
}
