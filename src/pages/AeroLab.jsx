import React, { useState, useMemo } from 'react';
import {
  Wind,
  Gauge,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Info,
  BookOpen,
  Cpu,
  Compass,
  AlertTriangle
} from 'lucide-react';
import {
  AERO_SIM_CONSTANTS,
  AERO_EDUCATION_TOPICS,
  AERO_LAB_SOURCES,
  calculateAeroSimulation
} from '../utils/aerodynamicsSimulation';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import {
  AerodynamicsFlowDiagram,
  VenturiGroundEffectDiagram,
  AERO_REGIONS
} from '../components/ui/AerodynamicsDiagram';
import { DRSRearWing } from '../components/ui/DRSRearWing';

export default function AeroLab({ onOpenTechLab, onInspectComponent }) {
  const [speedKmh, setSpeedKmh] = useState(AERO_SIM_CONSTANTS.defaultSpeedKmh);
  const [simMode, setSimMode] = useState('straight');
  const [drsRequested, setDrsRequested] = useState(false);
  const [showAirflow, setShowAirflow] = useState(true);
  const [selectedRegionId, setSelectedRegionId] = useState('rear-wing');
  const [groundStepId, setGroundStepId] = useState('throat');

  const sim = useMemo(
    () =>
      calculateAeroSimulation({
        speedKmh,
        mode: simMode,
        drsRequested
      }),
    [speedKmh, simMode, drsRequested]
  );

  const activeRegion =
    AERO_REGIONS.find((r) => r.id === selectedRegionId) || AERO_REGIONS[0];

  const handleModeSwitch = (nextMode) => {
    f1Audio.playClick();
    setSimMode(nextMode);
  };

  const handleDrsToggle = (nextState) => {
    if (!sim.drsAvailable) return;
    f1Audio.playGearShift();
    setDrsRequested(typeof nextState === 'boolean' ? nextState : !drsRequested);
  };

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Interactive DRS &amp; Airflow Simulator"
        icon={Wind}
        title="AERO LAB"
        subtitle="Experiment with Drag Reduction System states, vehicle speed scaling, airflow paths, and ground-effect physics."
        actions={
          <>
            {onOpenTechLab && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  f1Audio.playClick();
                  onOpenTechLab();
                }}
              >
                <Cpu size={14} />
                <span>Open Tech Lab</span>
              </Button>
            )}
            {onInspectComponent && (
              <Button
                variant="cyan"
                size="sm"
                onClick={() => {
                  f1Audio.playGearShift();
                  onInspectComponent('rearWing');
                }}
              >
                <Compass size={14} />
                <span>Inspect Rear Wing in 3D</span>
              </Button>
            )}
          </>
        }
      />

      {/* Simulated Model Transparency Notice */}
      <div className="apx-alert apx-alert--info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: '#fff' }}>Educational Aerodynamic Simulation:</strong> Force calculations use{' '}
          <code>F = 0.5 × ρ × C × A × v²</code> with illustrative coefficients (<code>Cl</code> {sim.cl.toFixed(2)},{' '}
          <code>Cd</code> {sim.cd.toFixed(2)}, <code>A</code> {AERO_SIM_CONSTANTS.referenceAreaM2.toFixed(2)} m²,{' '}
          <code>ρ</code> {AERO_SIM_CONSTANTS.airDensityKgM3} kg/m³). Values represent simulated estimates rather than official Mercedes W14 wind-tunnel or CFD telemetry.
        </div>
      </div>

      {/* Main Split Workbench: Left Side-View Airflow + Zone Bar | Right DRS + Speed + Telemetry */}
      <div className="apx-aero-grid">
        {/* Left: Animated Airflow Canvas & Zone Selector */}
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
            <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Side-Profile Airflow Tunnel</span>
              <Badge variant={sim.drsOpen ? 'cyan' : 'red'}>
                {sim.drsOpen ? 'DRS OPEN • LOW DRAG' : 'DRS CLOSED • HIGH LOAD'}
              </Badge>
            </div>
            <Button
              size="sm"
              variant={showAirflow ? 'cyan' : 'ghost'}
              onClick={() => {
                f1Audio.playClick();
                setShowAirflow(!showAirflow);
              }}
            >
              {showAirflow ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{showAirflow ? 'Airflow Visible' : 'Airflow Hidden'}</span>
            </Button>
          </div>

          <AerodynamicsFlowDiagram
            speedKmh={sim.speedKmh}
            airflowSpeedFactor={sim.airflowSpeedFactor}
            drsOpen={sim.drsOpen}
            showAirflow={showAirflow}
            highlightRegion={selectedRegionId}
            onSelectRegion={(id) => {
              f1Audio.playClick();
              setSelectedRegionId(id);
            }}
          />

          {/* Zone Selector Pills + Selected Zone Info */}
          <div className="apx-stack-sm">
            <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
              {AERO_REGIONS.map((region) => {
                const isSelected = region.id === selectedRegionId;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedRegionId(region.id);
                    }}
                    className={`apx-aero-zone-pill ${isSelected ? 'is-active' : ''}`.trim()}
                  >
                    {region.label}
                  </button>
                );
              })}
            </div>
            <div className="apx-inset">
              <div className="apx-between" style={{ marginBottom: '3px', gap: '8px' }}>
                <span className="font-racing" style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                  {activeRegion.label}
                </span>
                <span className="font-mono apx-muted" style={{ fontSize: '0.66rem' }}>
                  ILLUSTRATIVE ZONE
                </span>
              </div>
              <p className="apx-muted" style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.45 }}>
                {activeRegion.note}
              </p>
            </div>
          </div>

          {/* Ground Effect & Venturi Interactive Visualization */}
          <div className="apx-stack-sm" style={{ paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
            <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Underfloor Ground Effect &amp; Venturi Tunnels</span>
              <Badge variant="amber">Conceptual Model</Badge>
            </div>
            <VenturiGroundEffectDiagram
              activeStepId={groundStepId}
              onSelectStep={(id) => {
                f1Audio.playClick();
                setGroundStepId(id);
              }}
            />
          </div>
        </Card>

        {/* Right: Speed Control, Mode Switcher, DRS Flap Toggle & Live Telemetry */}
        <div className="apx-stack-md">
          {/* Speed Slider & Simulated Telemetry Readouts */}
          <Card className="apx-stack-md">
            <div className="apx-between">
              <span className="apx-eyebrow" style={{ margin: 0 }}>Velocity &amp; Force Telemetry</span>
              <Badge variant="cyan">Simulated Estimate</Badge>
            </div>

            {/* Interactive Speed Control */}
            <div className="apx-inset apx-stack-sm">
              <div className="apx-between">
                <label htmlFor="apx-aero-speed" className="apx-label" style={{ margin: 0 }}>
                  Car Airspeed
                </label>
                <div className="apx-row" style={{ gap: '6px' }}>
                  <span className="font-racing" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                    {sim.speedKmh}
                  </span>
                  <span className="font-mono apx-muted" style={{ fontSize: '0.74rem' }}>
                    km/h ({sim.velocityMs.toFixed(1)} m/s)
                  </span>
                </div>
              </div>
              <input
                id="apx-aero-speed"
                type="range"
                min={AERO_SIM_CONSTANTS.minSpeedKmh}
                max={AERO_SIM_CONSTANTS.maxSpeedKmh}
                step={5}
                value={speedKmh}
                onChange={(e) => setSpeedKmh(Number(e.target.value))}
                className="apx-range-slider"
              />
              <div className="apx-between font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
                <span>80 km/h (Hairpin)</span>
                <span>200 km/h</span>
                <span>350 km/h (Vmax)</span>
              </div>
            </div>

            {/* 4 Simulated Metric Cards */}
            <div className="apx-grid apx-grid--2">
              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">Simulated Downforce</div>
                <div className="font-racing" style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                  {Math.round(sim.downforceKgf).toLocaleString()} kgf
                </div>
                <div className="font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
                  {Math.round(sim.downforceN).toLocaleString()} N (Est.)
                </div>
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">Simulated Drag</div>
                <div className="font-racing" style={{ fontSize: '1.08rem', fontWeight: 800, color: sim.drsOpen ? '#34d399' : '#f87171' }}>
                  {Math.round(sim.dragKgf).toLocaleString()} kgf
                </div>
                <div className="font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
                  {Math.round(sim.dragN).toLocaleString()} N {sim.drsOpen ? `(-${sim.dragSavingPct.toFixed(0)}% DRS)` : '(Baseline)'}
                </div>
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">Dynamic Pressure (q)</div>
                <div className="font-racing" style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
                  {(sim.dynamicPressurePa / 1000).toFixed(2)} kPa
                </div>
                <div className="font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
                  ½ρv² Scaling
                </div>
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">DRS Flap Status</div>
                <div className="font-racing" style={{ fontSize: '0.95rem', fontWeight: 700, color: sim.drsOpen ? 'var(--accent-cyan)' : '#fbbf24' }}>
                  {sim.drsOpen ? 'OPEN' : sim.drsAvailable ? 'CLOSED' : 'LOCKED CLOSED'}
                </div>
                <div className="font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
                  Cd {sim.cd.toFixed(2)} / Cl {sim.cl.toFixed(2)}
                </div>
              </div>
            </div>
          </Card>

          {/* Straight-Line vs Cornering Mode & Interactive DRS Controls */}
          <Card className="apx-stack-md">
            <div className="apx-between">
              <span className="apx-eyebrow" style={{ margin: 0 }}>Track Condition &amp; DRS Control</span>
              <Gauge size={15} style={{ color: 'var(--accent-cyan)' }} />
            </div>

            <div className="apx-segmented" style={{ width: '100%' }} role="group" aria-label="Driving simulation mode">
              <Button
                size="sm"
                variant={simMode === 'straight' ? 'cyan' : 'ghost'}
                onClick={() => handleModeSwitch('straight')}
                style={{ flex: 1 }}
              >
                Straight-Line Mode
              </Button>
              <Button
                size="sm"
                variant={simMode === 'cornering' ? 'primary' : 'ghost'}
                onClick={() => handleModeSwitch('cornering')}
                style={{ flex: 1 }}
              >
                Cornering Mode
              </Button>
            </div>

            {simMode === 'straight' ? (
              <div className="apx-inset" style={{ borderColor: 'rgba(0, 210, 190, 0.25)' }}>
                <div className="font-racing" style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                  STRAIGHT-LINE ACCELERATION MODE
                </div>
                <p className="apx-muted" style={{ margin: 0, fontSize: '0.76rem', lineHeight: 1.45 }}>
                  Lateral load is minimal, allowing DRS activation to stall upper rear-wing drag and boost terminal acceleration on long straights.
                </p>
              </div>
            ) : (
              <div className="apx-inset" style={{ borderColor: 'rgba(225, 6, 0, 0.38)', background: 'rgba(225, 6, 0, 0.08)' }}>
                <div className="apx-row" style={{ gap: '6px', marginBottom: '4px' }}>
                  <AlertTriangle size={14} style={{ color: '#f87171', flexShrink: 0 }} />
                  <span className="font-racing" style={{ fontSize: '0.78rem', color: '#f87171' }}>
                    DRS LOCKED IN CORNERING MODE
                  </span>
                </div>
                <p className="apx-muted" style={{ margin: 0, fontSize: '0.76rem', lineHeight: 1.45 }}>
                  DRS closes automatically on braking or corner entry because losing rear downforce would destabilize the rear axle and slash lateral tyre grip.
                </p>
              </div>
            )}

            {/* Animated Switch Control */}
            <button
              type="button"
              disabled={!sim.drsAvailable}
              onClick={() => handleDrsToggle()}
              className={`apx-drs-switch ${sim.drsOpen ? 'is-open' : ''} ${!sim.drsAvailable ? 'is-locked' : ''}`.trim()}
              aria-pressed={sim.drsOpen}
            >
              <span className="apx-row" style={{ gap: '8px' }}>
                {sim.drsOpen ? (
                  <Unlock size={16} style={{ color: 'var(--accent-cyan)' }} />
                ) : (
                  <Lock size={16} style={{ color: sim.drsAvailable ? 'var(--accent-red)' : '#94a3b8' }} />
                )}
                <span className="font-racing" style={{ fontSize: '0.82rem', color: '#fff' }}>
                  {sim.drsOpen
                    ? 'DRS ACTIVE — CLICK TO CLOSE FLAP'
                    : sim.drsAvailable
                    ? 'DRS STANDBY — CLICK TO OPEN FLAP'
                    : 'DRS DISABLED IN CORNERS'}
                </span>
              </span>
              <span className="apx-drs-pill">
                <span className="apx-drs-pill__knob" />
              </span>
            </button>

            <DRSRearWing
              drsOpen={sim.drsOpen}
              drsAvailable={sim.drsAvailable}
              onToggle={handleDrsToggle}
            />
          </Card>
        </div>
      </div>

      {/* Educational Explanation Cards */}
      <section className="apx-stack-md">
        <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span className="apx-eyebrow">Engineering Fundamentals</span>
            <h2 className="apx-section-title">How Formula 1 Aerodynamics Work</h2>
          </div>
          {onOpenTechLab && (
            <Button size="sm" variant="ghost" onClick={onOpenTechLab}>
              <span>View Full Specs in Tech Lab</span>
            </Button>
          )}
        </div>

        <div className="apx-grid apx-grid--3">
          {AERO_EDUCATION_TOPICS.map((topic) => (
            <Card key={topic.id} padding="sm" hover className="apx-stack-sm">
              <div className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                {topic.question}
              </div>
              <p className="apx-muted" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.55 }}>
                {topic.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Source Attribution */}
      <Card padding="sm">
        <div className="apx-row" style={{ gap: '8px', marginBottom: '6px' }}>
          <BookOpen size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span className="apx-label" style={{ margin: 0 }}>Sources &amp; Modeling Basis</span>
        </div>
        <div className="apx-row" style={{ gap: '14px', flexWrap: 'wrap' }}>
          {AERO_LAB_SOURCES.map((src) => (
            <span key={src} className="apx-muted" style={{ fontSize: '0.73rem' }}>
              • {src}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
