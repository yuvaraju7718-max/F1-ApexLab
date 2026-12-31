import React, { useState, useMemo } from 'react';
import {
  BatteryCharging,
  RotateCcw,
  Cpu,
  Wind,
  Activity,
  Timer,
  Info,
  Zap,
  BookOpen,
  AlertTriangle
} from 'lucide-react';
import {
  POWER_UNIT_GENERATIONS,
  POWER_UNIT_COMPONENTS,
  OPERATING_MODES,
  PU_MANAGEMENT_PROFILES,
  PU_SIM_DEFAULTS,
  PU_SIM_LIMITS,
  POWER_UNIT_EDUCATION,
  getGenerationById,
  simulateLapEnergyBalance,
  compareEnergyProfiles
} from '../data/powerUnitSimulation';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { PowerUnitDiagram } from '../components/PowerUnitDiagram';
import { EnergyFlowGraph } from '../components/EnergyFlowGraph';

export default function PowerUnitLab({
  onOpenTechLab,
  onOpenAeroLab,
  onOpenTelemetryLab,
  onOpenStrategyLab
}) {
  const [config, setConfig] = useState({ ...PU_SIM_DEFAULTS });
  const [operatingModeId, setOperatingModeId] = useState('accel');
  const [selectedComponentId, setSelectedComponentId] = useState('ice');

  const generation = useMemo(
    () => getGenerationById(config.generationId),
    [config.generationId]
  );

  const visibleComponents = useMemo(
    () => POWER_UNIT_COMPONENTS.filter((c) => c.presentIn.includes(generation.id)),
    [generation.id]
  );

  const activeComponent =
    visibleComponents.find((c) => c.id === selectedComponentId) || visibleComponents[0];
  const activeMode =
    OPERATING_MODES.find((m) => m.id === operatingModeId) || OPERATING_MODES[0];

  const sim = useMemo(() => simulateLapEnergyBalance(config), [config]);
  const profileComparisons = useMemo(
    () => compareEnergyProfiles(config),
    [
      config.generationId,
      config.initialSocPct,
      config.recoveryEfficiency,
      config.deploymentEfficiency
    ]
  );

  const handleGenerationSwitch = (genId) => {
    f1Audio.playGearShift();
    const nextGen = getGenerationById(genId);
    if (!nextGen.hasMguH && selectedComponentId === 'mgu-h') {
      setSelectedComponentId('mgu-k');
    }
    setConfig((prev) => ({ ...prev, generationId: genId }));
  };

  const handleProfilePreset = (profile) => {
    f1Audio.playClick();
    setConfig((prev) => ({
      ...prev,
      profileId: profile.id,
      deploymentIntensity: profile.deploymentIntensity,
      recoveryIntensity: profile.recoveryIntensity
    }));
  };

  const handleReset = () => {
    f1Audio.playClick();
    setConfig({ ...PU_SIM_DEFAULTS });
    setOperatingModeId('accel');
    setSelectedComponentId('ice');
  };

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Hybrid Generation Architecture &amp; Energy Balance"
        icon={BatteryCharging}
        title="POWER UNIT LAB"
        subtitle="Explore 2022–2025 vs. 2026 F1 hybrid power units and simulate lap-by-lap energy recovery and deployment."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleReset}>
              <RotateCcw size={14} />
              <span>Reset Defaults</span>
            </Button>
            {onOpenTechLab && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenTechLab(); }}>
                <Cpu size={14} />
                <span>Tech Lab</span>
              </Button>
            )}
            {onOpenAeroLab && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenAeroLab(); }}>
                <Wind size={14} />
                <span>Aero Lab</span>
              </Button>
            )}
            {onOpenTelemetryLab && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenTelemetryLab(); }}>
                <Activity size={14} />
                <span>Telemetry Lab</span>
              </Button>
            )}
            {onOpenStrategyLab && (
              <Button variant="cyan" size="sm" onClick={() => { f1Audio.playClick(); onOpenStrategyLab(); }}>
                <Timer size={14} />
                <span>Strategy Lab</span>
              </Button>
            )}
          </>
        }
      />

      {/* Illustrative Model Disclaimer */}
      <div className="apx-alert apx-alert--info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: '#fff' }}>Educational Hybrid Energy Model:</strong> Calculates energy using{' '}
          <code>Energy (MJ) = Power (kW) × Time (s) / 1000</code> with strictly bounded Energy Store capacity (0–100% SoC) and illustrative conversion efficiencies. It does not reproduce confidential FIA/team energy-management software.
        </div>
      </div>

      {/* Generation Selector */}
      <Card padding="sm" className="apx-stack-sm">
        <div className="apx-between" style={{ gap: '10px', flexWrap: 'wrap' }}>
          <div className="apx-row" style={{ gap: '8px' }}>
            <Zap size={15} style={{ color: 'var(--accent-cyan)' }} />
            <span className="apx-eyebrow" style={{ margin: 0 }}>Select Power Unit Generation</span>
          </div>
          <Badge variant={generation.hasMguH ? 'amber' : 'cyan'}>{generation.eraBadge}</Badge>
        </div>

        <div className="apx-grid apx-grid--2">
          {POWER_UNIT_GENERATIONS.map((gen) => {
            const isSelected = gen.id === generation.id;
            return (
              <button
                key={gen.id}
                type="button"
                onClick={() => handleGenerationSwitch(gen.id)}
                className={`apx-pu-gen-btn ${isSelected ? 'is-selected' : ''}`.trim()}
              >
                <div className="apx-between" style={{ width: '100%', gap: '8px' }}>
                  <span className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                    {gen.name}
                  </span>
                  <Badge variant={gen.hasMguH ? 'amber' : 'cyan'}>
                    {gen.mguKMaxPowerKw} kW MGU-K
                  </Badge>
                </div>
                <p className="apx-muted" style={{ margin: 0, fontSize: '0.75rem', lineHeight: 1.45, textAlign: 'left' }}>
                  {gen.summary}
                </p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Interactive Power Unit Architecture Diagram + Component Breakdown */}
      <div className="apx-pu-arch-grid">
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <div>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Interactive Architecture Schematic</span>
              <h2 className="font-racing" style={{ fontSize: '1rem', margin: '2px 0 0', color: '#fff' }}>
                {generation.name}
              </h2>
            </div>
            <Badge variant="neutral">Click Any Subsystem</Badge>
          </div>

          {/* Operating Modes Switcher */}
          <div className="apx-stack-sm">
            <span className="apx-label" style={{ margin: 0 }}>Operating Mode</span>
            <div className="apx-pu-mode-row" role="radiogroup" aria-label="Power unit operating mode">
              {OPERATING_MODES.map((mode) => {
                const active = mode.id === operatingModeId;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      f1Audio.playClick();
                      setOperatingModeId(mode.id);
                    }}
                    className={`apx-pu-mode-btn apx-pu-mode-btn--${mode.tone} ${active ? 'is-active' : ''}`.trim()}
                  >
                    {mode.shortName}
                  </button>
                );
              })}
            </div>
            <div className="apx-inset">
              <div className="font-racing" style={{ fontSize: '0.76rem', color: '#fff', marginBottom: '2px' }}>
                {activeMode.name}
              </div>
              <p className="apx-muted" style={{ margin: 0, fontSize: '0.75rem', lineHeight: 1.45 }}>
                {activeMode.summary}
              </p>
            </div>
          </div>

          <PowerUnitDiagram
            generation={generation}
            operatingModeId={operatingModeId}
            selectedComponentId={activeComponent?.id}
            onSelectComponent={(id) => {
              f1Audio.playClick();
              setSelectedComponentId(id);
            }}
          />

          {/* Quick Component Selector Strip */}
          <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
            {visibleComponents.map((comp) => (
              <Button
                key={comp.id}
                size="sm"
                variant={activeComponent?.id === comp.id ? 'cyan' : 'secondary'}
                onClick={() => {
                  f1Audio.playClick();
                  setSelectedComponentId(comp.id);
                }}
              >
                {comp.abbr}
              </Button>
            ))}
          </div>
        </Card>

        {/* Component Specification Panel */}
        <Card className="apx-stack-md apx-tech-detail">
          {activeComponent && (
            <>
              <div>
                <div className="apx-row" style={{ gap: '8px', marginBottom: '4px' }}>
                  <Badge variant="cyan">{activeComponent.abbr}</Badge>
                  <Badge variant={generation.hasMguH ? 'amber' : 'cyan'}>
                    {generation.shortName}
                  </Badge>
                </div>
                <h3 className="font-racing" style={{ fontSize: '1.02rem', margin: 0, color: '#fff' }}>
                  {activeComponent.name}
                </h3>
              </div>

              <div>
                <div className="apx-label" style={{ color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                  Engineering Purpose
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  {activeComponent.purpose}
                </p>
              </div>

              <div className="apx-stack-sm">
                <div className="apx-inset">
                  <div className="apx-label">Energy Input</div>
                  <div style={{ fontSize: '0.78rem', color: '#34d399' }}>{activeComponent.energyInput}</div>
                </div>
                <div className="apx-inset">
                  <div className="apx-label">Energy Output</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>{activeComponent.energyOutput}</div>
                </div>
                <div className="apx-inset">
                  <div className="apx-label">Operating Conditions</div>
                  <div className="apx-muted" style={{ fontSize: '0.76rem', lineHeight: 1.45 }}>
                    {activeComponent.operatingConditions}
                  </div>
                </div>
              </div>

              <div>
                <div className="apx-label" style={{ marginBottom: '4px' }}>Architectural Context</div>
                <p className="apx-muted" style={{ margin: 0, fontSize: '0.79rem', lineHeight: 1.5 }}>
                  {activeComponent.explanation}
                </p>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Lap Energy Recovery Controls + Graph + Per-Segment Table */}
      <div className="apx-strat-grid">
        {/* Left: Simulation Controls */}
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <span className="apx-eyebrow" style={{ margin: 0 }}>Energy Management Controls</span>
            <Badge variant="neutral">7 Fictional Segments</Badge>
          </div>

          <div className="apx-stack-sm">
            <span className="apx-label" style={{ margin: 0 }}>Energy Management Profile</span>
            <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
              {PU_MANAGEMENT_PROFILES.map((prof) => (
                <Button
                  key={prof.id}
                  size="sm"
                  variant={config.profileId === prof.id ? 'cyan' : 'secondary'}
                  onClick={() => handleProfilePreset(prof)}
                >
                  {prof.shortName}
                </Button>
              ))}
            </div>
          </div>

          <div className="apx-stack-sm">
            <div className="apx-inset apx-stack-sm">
              <div className="apx-between">
                <label htmlFor="pu-init-soc" className="apx-label" style={{ margin: 0 }}>Initial Battery Charge</label>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#a78bfa', fontWeight: 700 }}>
                  {config.initialSocPct}% ({sim.initialEnergyMj.toFixed(2)} MJ)
                </span>
              </div>
              <input
                id="pu-init-soc"
                type="range"
                min={PU_SIM_LIMITS.minSocPct}
                max={PU_SIM_LIMITS.maxSocPct}
                step={5}
                value={config.initialSocPct}
                onChange={(e) => setConfig((prev) => ({ ...prev, initialSocPct: Number(e.target.value) }))}
                className="apx-range-slider"
              />
            </div>

            <div className="apx-grid apx-grid--2">
              <div className="apx-inset apx-stack-sm">
                <div className="apx-between">
                  <label htmlFor="pu-deploy" className="apx-label" style={{ margin: 0 }}>Deploy Intensity</label>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                    {Math.round(config.deploymentIntensity * 100)}%
                  </span>
                </div>
                <input
                  id="pu-deploy"
                  type="range"
                  min={PU_SIM_LIMITS.minIntensity}
                  max={PU_SIM_LIMITS.maxIntensity}
                  step={0.04}
                  value={config.deploymentIntensity}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      profileId: 'custom',
                      deploymentIntensity: Number(e.target.value)
                    }))
                  }
                  className="apx-range-slider"
                />
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-between">
                  <label htmlFor="pu-recov" className="apx-label" style={{ margin: 0 }}>Recovery Intensity</label>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: '#34d399', fontWeight: 700 }}>
                    {Math.round(config.recoveryIntensity * 100)}%
                  </span>
                </div>
                <input
                  id="pu-recov"
                  type="range"
                  min={PU_SIM_LIMITS.minIntensity}
                  max={PU_SIM_LIMITS.maxIntensity}
                  step={0.04}
                  value={config.recoveryIntensity}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      profileId: 'custom',
                      recoveryIntensity: Number(e.target.value)
                    }))
                  }
                  className="apx-range-slider"
                />
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-between">
                  <label htmlFor="pu-rec-eff" className="apx-label" style={{ margin: 0 }}>Recovery Efficiency</label>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: '#fff', fontWeight: 700 }}>
                    {Math.round(config.recoveryEfficiency * 100)}%
                  </span>
                </div>
                <input
                  id="pu-rec-eff"
                  type="range"
                  min={PU_SIM_LIMITS.minEfficiency}
                  max={PU_SIM_LIMITS.maxEfficiency}
                  step={0.01}
                  value={config.recoveryEfficiency}
                  onChange={(e) => setConfig((prev) => ({ ...prev, recoveryEfficiency: Number(e.target.value) }))}
                  className="apx-range-slider"
                />
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-between">
                  <label htmlFor="pu-dep-eff" className="apx-label" style={{ margin: 0 }}>Deploy Efficiency</label>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: '#fff', fontWeight: 700 }}>
                    {Math.round(config.deploymentEfficiency * 100)}%
                  </span>
                </div>
                <input
                  id="pu-dep-eff"
                  type="range"
                  min={PU_SIM_LIMITS.minEfficiency}
                  max={PU_SIM_LIMITS.maxEfficiency}
                  step={0.01}
                  value={config.deploymentEfficiency}
                  onChange={(e) => setConfig((prev) => ({ ...prev, deploymentEfficiency: Number(e.target.value) }))}
                  className="apx-range-slider"
                />
              </div>
            </div>
          </div>

          {/* Boundary Warnings for Overflow or Battery Depletion */}
          {sim.totalUnusedRecoveryMj > 0.02 && (
            <div className="apx-inset apx-row" style={{ gap: '8px', borderColor: 'rgba(245, 158, 11, 0.42)', background: 'rgba(245, 158, 11, 0.08)' }}>
              <AlertTriangle size={14} style={{ color: '#fbbf24', flexShrink: 0 }} />
              <span style={{ fontSize: '0.74rem', color: '#fde68a' }}>
                Battery reached 100% capacity: <strong>{sim.totalUnusedRecoveryMj.toFixed(2)} MJ</strong> of potential recovery could not be stored.
              </span>
            </div>
          )}

          {sim.totalUnmetDemandMj > 0.02 && (
            <div className="apx-inset apx-row" style={{ gap: '8px', borderColor: 'rgba(225, 6, 0, 0.42)', background: 'rgba(225, 6, 0, 0.08)' }}>
              <AlertTriangle size={14} style={{ color: '#f87171', flexShrink: 0 }} />
              <span style={{ fontSize: '0.74rem', color: '#fca5a5' }}>
                Battery depleted during deployment ("clipping"): <strong>{sim.totalUnmetDemandMj.toFixed(2)} MJ</strong> demand unmet.
              </span>
            </div>
          )}
        </Card>

        {/* Right: KPI Metrics + EnergyFlowGraph + Per-Segment Breakdown */}
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <div>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Simulated Lap Energy Balance</span>
              <h2 className="font-racing" style={{ fontSize: '1.05rem', margin: '2px 0 0', color: '#fff' }}>
                Recovery, Deployment &amp; Battery Trajectory
              </h2>
            </div>
            <Badge variant="cyan">{generation.batteryCapacityMj.toFixed(1)} MJ MAX CAP</Badge>
          </div>

          <div className="apx-pu-kpi-grid">
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Recovered (Stored)</span>
              <strong className="font-racing" style={{ fontSize: '0.98rem', color: '#34d399' }}>
                +{sim.totalRecoveredMj.toFixed(2)} MJ
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Deployed Output</span>
              <strong className="font-racing" style={{ fontSize: '0.98rem', color: 'var(--accent-cyan)' }}>
                -{sim.totalDeployedMj.toFixed(2)} MJ
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Unused Overflow</span>
              <strong className="font-racing" style={{ fontSize: '0.98rem', color: '#fbbf24' }}>
                {sim.totalUnusedRecoveryMj.toFixed(2)} MJ
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Unmet Demand</span>
              <strong className="font-racing" style={{ fontSize: '0.98rem', color: '#f87171' }}>
                {sim.totalUnmetDemandMj.toFixed(2)} MJ
              </strong>
            </div>
          </div>

          <EnergyFlowGraph sim={sim} />

          {/* Per-Segment Readout Grid */}
          <div className="apx-stack-sm">
            <span className="apx-label" style={{ margin: 0 }}>Segment-by-Segment Balance</span>
            <div className="apx-pu-seg-list">
              {sim.segments.map((seg) => (
                <div key={seg.id} className="apx-pu-seg-row font-mono">
                  <span style={{ color: '#fff', fontWeight: 600 }}>
                    S{seg.number}. {seg.shortName} ({seg.durationSec}s)
                  </span>
                  <span style={{ color: '#34d399' }}>+{seg.recoveredMj.toFixed(2)} MJ</span>
                  <span style={{ color: 'var(--accent-cyan)' }}>-{seg.deployedMj.toFixed(2)} MJ</span>
                  <span style={{ color: '#a78bfa' }}>{seg.endSocPct.toFixed(0)}% SoC</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Energy Profile Comparison */}
      <Card className="apx-stack-md">
        <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <span className="apx-eyebrow">Deterministic Energy Trade-Offs</span>
            <h2 className="apx-section-title">Energy Management Profile Comparison</h2>
          </div>
          <span className="apx-muted" style={{ fontSize: '0.75rem' }}>
            Higher electrical deployment boosts single-lap straight power at the risk of battery depletion; conservation stores energy without assuming fastest lap speed.
          </span>
        </div>

        <div className="apx-grid apx-grid--3">
          {profileComparisons.map(({ profile, sim: pSim }) => {
            const isSelected = config.profileId === profile.id;
            return (
              <div
                key={profile.id}
                className={`apx-strat-compare-card ${isSelected ? 'is-fastest' : ''}`.trim()}
              >
                <div className="apx-between" style={{ gap: '8px' }}>
                  <Badge variant={isSelected ? 'cyan' : 'neutral'}>{profile.tag}</Badge>
                  <span className="font-mono" style={{ fontSize: '0.68rem', color: '#a78bfa' }}>
                    End SoC: {pSim.finalSocPct.toFixed(1)}%
                  </span>
                </div>

                <div>
                  <div className="font-racing" style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>
                    {profile.name}
                  </div>
                  <p className="apx-muted" style={{ margin: '4px 0 0', fontSize: '0.74rem', lineHeight: 1.45 }}>
                    {profile.summary}
                  </p>
                </div>

                <div className="apx-stack-sm font-mono" style={{ fontSize: '0.74rem' }}>
                  <div className="apx-between">
                    <span className="apx-muted">Total Recovered:</span>
                    <strong style={{ color: '#34d399' }}>+{pSim.totalRecoveredMj.toFixed(2)} MJ</strong>
                  </div>
                  <div className="apx-between">
                    <span className="apx-muted">Total Deployed:</span>
                    <strong style={{ color: 'var(--accent-cyan)' }}>-{pSim.totalDeployedMj.toFixed(2)} MJ</strong>
                  </div>
                  <div className="apx-between">
                    <span className="apx-muted">Remaining Battery:</span>
                    <strong style={{ color: '#a78bfa' }}>{pSim.finalEnergyMj.toFixed(2)} MJ</strong>
                  </div>
                  <div className="apx-between">
                    <span className="apx-muted">Unused Regen Overflow:</span>
                    <span style={{ color: '#fbbf24' }}>{pSim.totalUnusedRecoveryMj.toFixed(2)} MJ</span>
                  </div>
                  <div className="apx-between">
                    <span className="apx-muted">Unmet Demand:</span>
                    <span style={{ color: '#f87171' }}>{pSim.totalUnmetDemandMj.toFixed(2)} MJ</span>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={isSelected ? 'cyan' : 'secondary'}
                  onClick={() => handleProfilePreset(profile)}
                  style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                >
                  <span>{isSelected ? 'Active Profile' : 'Apply Profile'}</span>
                </Button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Educational Content */}
      <section className="apx-stack-md">
        <div>
          <span className="apx-eyebrow">Hybrid Powertrain Fundamentals</span>
          <h2 className="apx-section-title">How Formula 1 Energy Recovery Works</h2>
        </div>

        <div className="apx-grid apx-grid--3">
          {POWER_UNIT_EDUCATION.map((topic) => (
            <Card key={topic.id} padding="sm" hover className="apx-stack-sm">
              <div className="apx-row" style={{ gap: '6px' }}>
                <BookOpen size={14} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                <div className="font-racing" style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                  {topic.question}
                </div>
              </div>
              <p className="apx-muted" style={{ margin: 0, fontSize: '0.79rem', lineHeight: 1.55 }}>
                {topic.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
