import React, { useState, useMemo } from 'react';
import {
  Timer,
  RotateCcw,
  Plus,
  Trash2,
  Info,
  AlertTriangle,
  Compass,
  Target,
  Trophy,
  Wrench,
  BookOpen
} from 'lucide-react';
import {
  STRATEGY_DEFAULTS,
  STRATEGY_LIMITS,
  DRY_TYRE_COMPOUNDS,
  STRATEGY_EDUCATION_TOPICS,
  validateStrategyConfig,
  simulateRaceStrategy,
  compareStrategies,
  getDefaultStrategyPresets,
  formatRaceTime,
  formatLapTime
} from '../data/tyreStrategySimulation';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button, IconButton } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import {
  TyreCompoundSelector,
  TyreStintTimeline,
  TyreDegradationGraph,
  TyreIconSvg
} from '../components/TyreStrategyDiagram';

function clampStopsWithinRace(stops, totalLaps) {
  const safeMax = totalLaps - 1;
  const sorted = [...stops].sort((a, b) => a.lap - b.lap);
  const clamped = [];
  let minAllowed = 2;

  for (let i = 0; i < sorted.length; i += 1) {
    const remainingAfter = sorted.length - 1 - i;
    const maxAllowed = safeMax - remainingAfter;
    if (minAllowed > maxAllowed) break;
    const nextLap = Math.max(minAllowed, Math.min(maxAllowed, Math.round(sorted[i].lap)));
    clamped.push({ ...sorted[i], lap: nextLap });
    minAllowed = nextLap + 1;
  }
  return clamped;
}

export default function StrategyLab({ onOpenTrackMind, onOpenGridPredict }) {
  const [config, setConfig] = useState(() => ({
    ...STRATEGY_DEFAULTS,
    pitStops: STRATEGY_DEFAULTS.pitStops.map((s) => ({ ...s }))
  }));

  const validation = useMemo(() => validateStrategyConfig(config), [config]);
  const activeSim = useMemo(() => simulateRaceStrategy(config), [config]);
  const comparisons = useMemo(() => compareStrategies(config), [config]);
  const presetList = useMemo(() => getDefaultStrategyPresets(config), [config]);

  const handleReset = () => {
    f1Audio.playClick();
    setConfig({
      ...STRATEGY_DEFAULTS,
      pitStops: STRATEGY_DEFAULTS.pitStops.map((s) => ({ ...s }))
    });
  };

  const handleTotalLapsChange = (nextLaps) => {
    const clampedLaps = Math.max(
      STRATEGY_LIMITS.minLaps,
      Math.min(STRATEGY_LIMITS.maxLaps, Math.floor(Number(nextLaps) || STRATEGY_DEFAULTS.totalLaps))
    );
    setConfig((prev) => ({
      ...prev,
      totalLaps: clampedLaps,
      pitStops: clampStopsWithinRace(prev.pitStops, clampedLaps)
    }));
  };

  const handleUpdateStop = (stopId, changes) => {
    setConfig((prev) => {
      const idx = prev.pitStops.findIndex((s) => s.id === stopId);
      if (idx === -1) return prev;
      const minLap = idx === 0 ? 2 : prev.pitStops[idx - 1].lap + 1;
      const maxLap =
        idx === prev.pitStops.length - 1
          ? prev.totalLaps - 1
          : prev.pitStops[idx + 1].lap - 1;

      const updatedStops = prev.pitStops.map((s) => {
        if (s.id !== stopId) return s;
        const nextLap =
          changes.lap !== undefined
            ? Math.max(minLap, Math.min(maxLap, Math.floor(Number(changes.lap) || minLap)))
            : s.lap;
        return {
          ...s,
          ...changes,
          lap: nextLap
        };
      });
      return { ...prev, pitStops: updatedStops };
    });
  };

  const handleRemoveStop = (stopId) => {
    f1Audio.playClick();
    setConfig((prev) => ({
      ...prev,
      pitStops: prev.pitStops.filter((s) => s.id !== stopId)
    }));
  };

  const handleAddStop = () => {
    if (config.pitStops.length >= STRATEGY_LIMITS.maxPitStops) return;
    f1Audio.playGearShift();

    setConfig((prev) => {
      const sorted = [...prev.pitStops].sort((a, b) => a.lap - b.lap);
      const boundaries = [1, ...sorted.map((s) => s.lap), prev.totalLaps];

      // Pick midpoint of widest open stint gap
      let bestGap = 0;
      let candidateLap = null;
      for (let i = 0; i < boundaries.length - 1; i += 1) {
        const start = i === 0 ? 1 : boundaries[i];
        const end = i === boundaries.length - 2 ? prev.totalLaps : boundaries[i + 1];
        const gap = end - start;
        if (gap > bestGap && gap >= 2) {
          bestGap = gap;
          candidateLap = Math.floor((start + end) / 2);
        }
      }

      if (candidateLap === null || candidateLap < 2 || candidateLap >= prev.totalLaps) {
        return prev;
      }

      const lastComp = sorted.length
        ? sorted[sorted.length - 1].compound
        : prev.startCompound;
      const nextComp = lastComp === 'soft' ? 'medium' : 'soft';

      const nextStops = [
        ...sorted,
        { id: `stop-${Date.now()}`, lap: candidateLap, compound: nextComp }
      ].sort((a, b) => a.lap - b.lap);

      return {
        ...prev,
        pitStops: nextStops
      };
    });
  };

  const handleApplyPreset = (preset) => {
    f1Audio.playGearShift();
    setConfig({
      ...preset.config,
      pitStops: preset.config.pitStops.map((s, idx) => ({
        ...s,
        id: `preset-stop-${idx}-${Date.now()}`
      }))
    });
  };

  const canAddStop =
    config.pitStops.length < STRATEGY_LIMITS.maxPitStops &&
    activeSim.stints.some((s) => s.lengthLaps >= 3);

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Race Distance, Compounds &amp; Pit Windows"
        icon={Timer}
        title="TYRE STRATEGY LAB"
        subtitle="Simulate dry tyre degradation curves, pit-lane time loss, and stint windows across full Grand Prix distances."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleReset}>
              <RotateCcw size={14} />
              <span>Reset Defaults</span>
            </Button>
            {onOpenTrackMind && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  f1Audio.playClick();
                  onOpenTrackMind();
                }}
              >
                <Compass size={14} />
                <span>TrackMind</span>
              </Button>
            )}
            {onOpenGridPredict && (
              <Button
                variant="cyan"
                size="sm"
                onClick={() => {
                  f1Audio.playClick();
                  onOpenGridPredict();
                }}
              >
                <Target size={14} />
                <span>GridPredict</span>
              </Button>
            )}
          </>
        }
      />

      {/* Deterministic Model Notice */}
      <div className="apx-alert apx-alert--info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: '#fff' }}>Illustrative Deterministic Strategy Model:</strong> Calculations apply constant green-flag pacing with illustrative compound grip offsets, wear penalties, and pit-lane time loss. Fuel burn, weather, traffic, track evolution, and Safety Cars are not modeled, and results are not official race predictions.
        </div>
      </div>

      {/* Main Strategy Configurator + Live Stint Timeline */}
      <div className="apx-strat-grid">
        {/* Left: Interactive Controls */}
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <span className="apx-eyebrow" style={{ margin: 0 }}>Race &amp; Tyre Configuration</span>
            <Badge variant="cyan">{activeSim.totalLaps} LAPS</Badge>
          </div>

          {/* Numeric / Slider Race Parameters */}
          <div className="apx-grid apx-grid--2">
            <div className="apx-inset apx-stack-sm">
              <div className="apx-between">
                <label htmlFor="strat-laps" className="apx-label" style={{ margin: 0 }}>Race Distance</label>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                  {config.totalLaps} laps
                </span>
              </div>
              <input
                id="strat-laps"
                type="range"
                min={STRATEGY_LIMITS.minLaps}
                max={STRATEGY_LIMITS.maxLaps}
                step={1}
                value={config.totalLaps}
                onChange={(e) => handleTotalLapsChange(e.target.value)}
                className="apx-range-slider"
              />
            </div>

            <div className="apx-inset apx-stack-sm">
              <div className="apx-between">
                <label htmlFor="strat-baselap" className="apx-label" style={{ margin: 0 }}>Base Lap Time</label>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                  {formatLapTime(config.baseLapTimeSec)}
                </span>
              </div>
              <input
                id="strat-baselap"
                type="range"
                min={STRATEGY_LIMITS.minBaseLapSec}
                max={STRATEGY_LIMITS.maxBaseLapSec}
                step={0.5}
                value={config.baseLapTimeSec}
                onChange={(e) => setConfig((prev) => ({ ...prev, baseLapTimeSec: Number(e.target.value) }))}
                className="apx-range-slider"
              />
            </div>

            <div className="apx-inset apx-stack-sm">
              <div className="apx-between">
                <label htmlFor="strat-pitloss" className="apx-label" style={{ margin: 0 }}>Pit Lane Loss</label>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                  {config.pitLaneLossSec.toFixed(1)} s
                </span>
              </div>
              <input
                id="strat-pitloss"
                type="range"
                min={STRATEGY_LIMITS.minPitLossSec}
                max={STRATEGY_LIMITS.maxPitLossSec}
                step={0.5}
                value={config.pitLaneLossSec}
                onChange={(e) => setConfig((prev) => ({ ...prev, pitLaneLossSec: Number(e.target.value) }))}
                className="apx-range-slider"
              />
            </div>

            <div className="apx-inset apx-stack-sm">
              <div className="apx-between">
                <label htmlFor="strat-deg" className="apx-label" style={{ margin: 0 }}>Tyre Wear Factor</label>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  {config.degradationMultiplier.toFixed(2)}×
                </span>
              </div>
              <input
                id="strat-deg"
                type="range"
                min={STRATEGY_LIMITS.minDegMultiplier}
                max={STRATEGY_LIMITS.maxDegMultiplier}
                step={0.05}
                value={config.degradationMultiplier}
                onChange={(e) => setConfig((prev) => ({ ...prev, degradationMultiplier: Number(e.target.value) }))}
                className="apx-range-slider"
              />
            </div>
          </div>

          {/* Starting Compound */}
          <TyreCompoundSelector
            selectedId={config.startCompound}
            onChange={(compoundId) => {
              f1Audio.playClick();
              setConfig((prev) => ({ ...prev, startCompound: compoundId }));
            }}
          />

          {/* Scheduled Pit Stops */}
          <div className="apx-stack-sm">
            <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
              <div className="apx-row" style={{ gap: '6px' }}>
                <Wrench size={14} style={{ color: 'var(--accent-cyan)' }} />
                <span className="apx-label" style={{ margin: 0 }}>
                  Pit Stops ({config.pitStops.length} / {STRATEGY_LIMITS.maxPitStops})
                </span>
              </div>
              <Button
                size="sm"
                variant="cyan"
                disabled={!canAddStop}
                onClick={handleAddStop}
              >
                <Plus size={13} />
                <span>Add Pit Stop</span>
              </Button>
            </div>

            {config.pitStops.length === 0 ? (
              <div className="apx-inset">
                <p className="apx-muted" style={{ margin: 0, fontSize: '0.78rem' }}>
                  No pit stops scheduled. Click <strong>Add Pit Stop</strong> to split the race into multiple tyre stints.
                </p>
              </div>
            ) : (
              <div className="apx-stack-sm">
                {config.pitStops.map((stop, idx) => {
                  const minLap = idx === 0 ? 2 : config.pitStops[idx - 1].lap + 1;
                  const maxLap =
                    idx === config.pitStops.length - 1
                      ? config.totalLaps - 1
                      : config.pitStops[idx + 1].lap - 1;

                  return (
                    <div key={stop.id} className="apx-strat-stop-row">
                      <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
                        <div className="apx-row" style={{ gap: '8px' }}>
                          <Badge variant="amber">PIT #{idx + 1}</Badge>
                          <span className="font-mono" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                            Lap {stop.lap}
                          </span>
                          <span className="apx-muted font-mono" style={{ fontSize: '0.67rem' }}>
                            (Window L{minLap}–L{maxLap})
                          </span>
                        </div>

                        <IconButton
                          onClick={() => handleRemoveStop(stop.id)}
                          title={`Remove Pit Stop #${idx + 1}`}
                          aria-label={`Remove Pit Stop ${idx + 1}`}
                        >
                          <Trash2 size={14} />
                        </IconButton>
                      </div>

                      <input
                        type="range"
                        min={minLap}
                        max={maxLap}
                        step={1}
                        value={stop.lap}
                        onChange={(e) => handleUpdateStop(stop.id, { lap: Number(e.target.value) })}
                        className="apx-range-slider"
                        aria-label={`Pit stop ${idx + 1} lap`}
                      />

                      <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
                        <span className="apx-label" style={{ margin: 0, fontSize: '0.64rem' }}>Fit Compound:</span>
                        {DRY_TYRE_COMPOUNDS.map((comp) => {
                          const active = stop.compound === comp.id;
                          return (
                            <button
                              key={comp.id}
                              type="button"
                              onClick={() => {
                                f1Audio.playClick();
                                handleUpdateStop(stop.id, { compound: comp.id });
                              }}
                              className={`apx-strat-mini-comp ${active ? 'is-active' : ''}`.trim()}
                              style={{ '--comp-color': comp.color }}
                            >
                              <TyreIconSvg color={comp.color} label={comp.shortLabel} size={18} />
                              <span>{comp.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Validation & Dry Two-Compound Rule Alerts */}
            {validation.errors.map((err) => (
              <div key={err} className="apx-inset" style={{ borderColor: 'rgba(225, 6, 0, 0.45)', background: 'rgba(225, 6, 0, 0.08)' }}>
                <span className="font-mono" style={{ fontSize: '0.73rem', color: '#f87171' }}>{err}</span>
              </div>
            ))}
            {validation.warnings.map((warn) => (
              <div
                key={warn}
                className="apx-inset apx-row"
                style={{ gap: '8px', borderColor: 'rgba(245, 158, 11, 0.42)', background: 'rgba(245, 158, 11, 0.08)' }}
              >
                <AlertTriangle size={14} style={{ color: '#fbbf24', flexShrink: 0 }} />
                <span style={{ fontSize: '0.74rem', color: '#fde68a' }}>{warn}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Right: Simulated Race Telemetry & Visual Stint Timeline */}
        <div className="apx-stack-md">
          <Card className="apx-stack-md">
            <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span className="apx-eyebrow" style={{ margin: 0 }}>Simulated Race Summary</span>
                <h2 className="font-racing" style={{ fontSize: '1.05rem', margin: '2px 0 0', color: '#fff' }}>
                  Stint Timeline &amp; Estimated Pace
                </h2>
              </div>
              <Badge variant={activeSim.satisfiesDryCompoundRule ? 'emerald' : 'amber'}>
                {activeSim.satisfiesDryCompoundRule ? '2+ Compounds Used' : 'Single Compound'}
              </Badge>
            </div>

            <div className="apx-grid apx-grid--4">
              <div className="apx-inset apx-stack-sm">
                <span className="apx-metric-label">Total Est. Time</span>
                <span className="font-racing" style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)', fontWeight: 800 }}>
                  {formatRaceTime(activeSim.totalRaceTimeSec)}
                </span>
              </div>
              <div className="apx-inset apx-stack-sm">
                <span className="apx-metric-label">Avg Lap Time</span>
                <span className="font-racing" style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 700 }}>
                  {formatLapTime(activeSim.averageLapTimeSec)}
                </span>
              </div>
              <div className="apx-inset apx-stack-sm">
                <span className="apx-metric-label">Pit Time Loss</span>
                <span className="font-racing" style={{ fontSize: '0.95rem', color: '#fbbf24', fontWeight: 700 }}>
                  +{activeSim.totalPitLossSec.toFixed(1)}s
                </span>
              </div>
              <div className="apx-inset apx-stack-sm">
                <span className="apx-metric-label">Stops / Stints</span>
                <span className="font-racing" style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 700 }}>
                  {activeSim.pitStopCount} / {activeSim.stintCount}
                </span>
              </div>
            </div>

            <TyreStintTimeline
              stints={activeSim.stints}
              totalLaps={activeSim.totalLaps}
            />

            {/* Quick Load Reference Presets */}
            <div className="apx-stack-sm" style={{ paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
              <span className="apx-label" style={{ margin: 0 }}>Load Reference Strategy Preset</span>
              <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
                {presetList.map((preset) => (
                  <Button
                    key={preset.id}
                    size="sm"
                    variant="secondary"
                    onClick={() => handleApplyPreset(preset)}
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>
          </Card>

          {/* Tyre Degradation Curve SVG Chart */}
          <Card className="apx-stack-md">
            <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Compound Wear Curves</span>
              <Badge variant="neutral">Illustrative Comparison</Badge>
            </div>

            <TyreDegradationGraph
              curveLaps={Math.min(45, Math.max(20, Math.round(config.totalLaps * 0.72)))}
              degradationMultiplier={config.degradationMultiplier}
            />
          </Card>
        </div>
      </div>

      {/* Strategy Comparison Matrix */}
      <Card className="apx-stack-md">
        <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span className="apx-eyebrow">Custom Strategy vs. Baseline Presets</span>
            <h2 className="apx-section-title">Simulated Strategy Comparison</h2>
          </div>
          <span className="apx-muted" style={{ fontSize: '0.75rem' }}>
            Fastest estimate reflects chosen illustrative assumptions only ({config.totalLaps} laps, {config.pitLaneLossSec.toFixed(1)}s pit loss).
          </span>
        </div>

        <div className="apx-grid apx-grid--4">
          {comparisons.map((entry) => (
            <div
              key={entry.id}
              className={`apx-strat-compare-card ${entry.isFastest ? 'is-fastest' : ''} ${entry.isCustom ? 'is-custom' : ''}`.trim()}
            >
              <div className="apx-between" style={{ gap: '6px' }}>
                <Badge variant={entry.isFastest ? 'cyan' : entry.isCustom ? 'red' : 'neutral'}>
                  {entry.isFastest ? 'FASTEST SIM' : entry.tag}
                </Badge>
                {entry.isFastest && <Trophy size={14} style={{ color: 'var(--accent-cyan)' }} />}
              </div>

              <div>
                <div className="font-racing" style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700 }}>
                  {entry.name}
                </div>
                <div className="apx-muted" style={{ fontSize: '0.71rem', marginTop: '2px' }}>
                  {entry.summary}
                </div>
              </div>

              <div className="apx-stack-sm" style={{ marginTop: '4px' }}>
                <div className="apx-between font-mono" style={{ fontSize: '0.75rem' }}>
                  <span className="apx-muted">Total Time:</span>
                  <strong style={{ color: '#fff' }}>{formatRaceTime(entry.sim.totalRaceTimeSec)}</strong>
                </div>
                <div className="apx-between font-mono" style={{ fontSize: '0.74rem' }}>
                  <span className="apx-muted">Avg Lap:</span>
                  <span>{formatLapTime(entry.sim.averageLapTimeSec)}</span>
                </div>
                <div className="apx-between font-mono" style={{ fontSize: '0.74rem' }}>
                  <span className="apx-muted">Stops / Stints:</span>
                  <span>{entry.sim.pitStopCount} / {entry.sim.stintCount}</span>
                </div>
                <div className="apx-between font-mono" style={{ fontSize: '0.74rem' }}>
                  <span className="apx-muted">Pit Loss:</span>
                  <span>+{entry.sim.totalPitLossSec.toFixed(1)}s</span>
                </div>
                <div className="apx-between font-mono" style={{ fontSize: '0.75rem', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
                  <span className="apx-muted">Delta:</span>
                  <strong style={{ color: entry.isFastest ? 'var(--accent-cyan)' : '#fbbf24' }}>
                    {entry.isFastest ? 'BASELINE FASTEST' : `+${entry.deltaToFastestSec.toFixed(2)}s`}
                  </strong>
                </div>
              </div>

              {!entry.isCustom && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleApplyPreset(entry)}
                  style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                >
                  <span>Load into Simulator</span>
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Educational Explanations */}
      <section className="apx-stack-md">
        <div>
          <span className="apx-eyebrow">Race Strategy Fundamentals</span>
          <h2 className="apx-section-title">Understanding Formula 1 Tyre &amp; Pit Strategy</h2>
        </div>

        <div className="apx-grid apx-grid--3">
          {STRATEGY_EDUCATION_TOPICS.map((topic) => (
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
