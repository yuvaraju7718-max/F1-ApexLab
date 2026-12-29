import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Activity,
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Compass,
  Cpu,
  Wind,
  Timer,
  Info,
  GitCompare,
  BookOpen
} from 'lucide-react';
import {
  FICTIONAL_CIRCUIT_INFO,
  TELEMETRY_PROFILES,
  TELEMETRY_EDUCATION_CARDS,
  compareTelemetryProfiles,
  getSampleAtProgress,
  formatTelemetryLapTime
} from '../data/telemetrySimulation';
import { storageService } from '../services/storageService';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { TelemetryGraph } from '../components/TelemetryGraph';
import { TelemetryTrackMap } from '../components/TelemetryTrackMap';

const PLAYBACK_SPEEDS = [0.5, 1, 2, 4];

export default function TelemetryLab({
  onOpenTechLab,
  onOpenAeroLab,
  onOpenStrategyLab,
  onOpenTrackMind
}) {
  const [primaryProfileId, setPrimaryProfileId] = useState('aggressive');
  const [compareProfileId, setCompareProfileId] = useState('smooth');
  const [compareEnabled, setCompareEnabled] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [channels, setChannels] = useState({
    speed: true,
    throttle: true,
    brake: true
  });

  const rafRef = useRef(null);
  const lastFrameRef = useRef(null);

  const reducedMotion = useMemo(() => {
    const prefSaved = storageService.get('reducedMotion', false);
    const mediaQuery =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return Boolean(prefSaved || mediaQuery);
  }, []);

  const comparison = useMemo(
    () => compareTelemetryProfiles(primaryProfileId, compareProfileId),
    [primaryProfileId, compareProfileId]
  );

  const primaryData = comparison.primary.data;
  const primaryAnalysis = comparison.primary.analysis;
  const compareData = comparison.comparison.data;
  const compareAnalysis = comparison.comparison.analysis;

  const activeSample = useMemo(
    () => getSampleAtProgress(primaryData.samples, progress),
    [primaryData.samples, progress]
  );

  // Clean requestAnimationFrame playback loop with strict cleanup on unmount/pause
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return undefined;
    }

    const totalLapSec = Math.max(10, primaryData.totalTimeSec || 60);

    const tick = (now) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dtSec = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      setProgress((prev) => {
        const step = (dtSec * playbackSpeed) / totalLapSec;
        const next = prev + step;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
    };
  }, [isPlaying, playbackSpeed, primaryData.totalTimeSec]);

  const handleTogglePlay = () => {
    f1Audio.playClick();
    if (!isPlaying && progress >= 0.999) {
      setProgress(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleReset = () => {
    f1Audio.playClick();
    setIsPlaying(false);
    setProgress(0);
  };

  const handleSelectProfile = (id) => {
    f1Audio.playGearShift();
    setPrimaryProfileId(id);
    if (id === compareProfileId) {
      const other = TELEMETRY_PROFILES.find((p) => p.id !== id);
      if (other) setCompareProfileId(other.id);
    }
  };

  const handleToggleChannel = (key) => {
    f1Audio.playClick();
    setChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleScrub = (nextProgress) => {
    setProgress(Math.max(0, Math.min(1, Number(nextProgress) || 0)));
  };

  const currentElapsedSec = activeSample?.elapsedTimeSec || 0;

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Simulated Lap Trace &amp; Driver Style Analysis"
        icon={Activity}
        title="TELEMETRY LAB"
        subtitle="Inspect synchronized speed, throttle, brake, and gear telemetry across a fictional racing circuit."
        actions={
          <>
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
            {onOpenStrategyLab && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenStrategyLab(); }}>
                <Timer size={14} />
                <span>Strategy Lab</span>
              </Button>
            )}
            {onOpenTrackMind && (
              <Button variant="cyan" size="sm" onClick={() => { f1Audio.playClick(); onOpenTrackMind(); }}>
                <Compass size={14} />
                <span>TrackMind</span>
              </Button>
            )}
          </>
        }
      />

      {/* Fictional Telemetry Disclosure */}
      <div className="apx-alert apx-alert--info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: '#fff' }}>Simulated Fictional Telemetry:</strong> Speed, pedal inputs, gear shifts, and lap times are deterministically generated over the fictional{' '}
          <strong>{FICTIONAL_CIRCUIT_INFO.name}</strong> ({FICTIONAL_CIRCUIT_INFO.lengthKm.toFixed(1)} km) for educational analysis. They do not represent real F1 drivers or official FIA timing data.
        </div>
      </div>

      {/* Profile Selector & Playback Transport Bar */}
      <Card className="apx-stack-md">
        <div className="apx-between" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div className="apx-stack-sm" style={{ flex: 1, minWidth: 260 }}>
            <span className="apx-eyebrow" style={{ margin: 0 }}>Primary Driving Profile</span>
            <div className="apx-telem-profiles" role="radiogroup" aria-label="Select fictional driving profile">
              {TELEMETRY_PROFILES.map((profile) => {
                const isSelected = primaryProfileId === profile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectProfile(profile.id)}
                    className={`apx-telem-profile-btn ${isSelected ? 'is-selected' : ''}`.trim()}
                    style={{ '--prof-color': profile.color }}
                  >
                    <div className="apx-between" style={{ width: '100%', gap: '6px' }}>
                      <span className="font-racing" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
                        {profile.shortName}
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.62rem', color: profile.color }}>
                        {profile.tag}
                      </span>
                    </div>
                    <span className="apx-muted" style={{ fontSize: '0.69rem', lineHeight: 1.35, textAlign: 'left' }}>
                      {profile.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Synchronized Playback Transport Controls */}
        <div className="apx-telem-transport">
          <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <Button
              size="sm"
              variant={isPlaying ? 'primary' : 'cyan'}
              onClick={handleTogglePlay}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{isPlaying ? 'Pause' : progress >= 0.999 ? 'Replay Lap' : 'Play Lap'}</span>
            </Button>

            <Button size="sm" variant="secondary" onClick={handleReset}>
              <RotateCcw size={14} />
              <span>Reset</span>
            </Button>

            <div className="apx-segmented" role="group" aria-label="Playback speed multiplier">
              {PLAYBACK_SPEEDS.map((spd) => (
                <Button
                  key={spd}
                  size="sm"
                  variant={playbackSpeed === spd ? 'primary' : 'ghost'}
                  onClick={() => {
                    f1Audio.playClick();
                    setPlaybackSpeed(spd);
                  }}
                >
                  {spd}×
                </Button>
              ))}
            </div>
          </div>

          <div className="apx-telem-scrubber">
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={progress}
              onChange={(e) => handleScrub(e.target.value)}
              className="apx-range-slider"
              aria-label="Lap telemetry playback scrubber"
            />
          </div>

          <div className="apx-row font-mono" style={{ gap: '12px', fontSize: '0.76rem' }}>
            <span>
              ELAPSED: <strong style={{ color: 'var(--accent-cyan)' }}>{formatTelemetryLapTime(currentElapsedSec)}</strong>
            </span>
            <span className="apx-muted">/</span>
            <span>
              TOTAL EST: <strong style={{ color: '#fff' }}>{formatTelemetryLapTime(primaryData.totalTimeSec)}</strong>
            </span>
          </div>
        </div>

        {reducedMotion && (
          <span className="apx-muted" style={{ fontSize: '0.72rem' }}>
            Reduced-motion preference detected — lap playback remains manually controlled; scrub or click any track segment at your own pace.
          </span>
        )}
      </Card>

      {/* Live Telemetry Dashboard Strip */}
      {activeSample && (
        <div className="apx-telem-kpis">
          <div className="apx-inset apx-stack-sm">
            <div className="apx-between">
              <span className="apx-metric-label">Speedometer</span>
              <Gauge size={14} style={{ color: 'var(--accent-cyan)' }} />
            </div>
            <div className="font-racing" style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--accent-cyan)' }}>
              {Math.round(activeSample.speedKmh)} <span style={{ fontSize: '0.72rem', fontWeight: 600 }}>km/h</span>
            </div>
            <div className="apx-progress">
              <div
                className="apx-progress__fill"
                style={{ width: `${Math.min(100, (activeSample.speedKmh / 350) * 100)}%`, background: 'var(--accent-cyan)' }}
              />
            </div>
          </div>

          <div className="apx-inset apx-stack-sm">
            <span className="apx-metric-label">Throttle Input</span>
            <div className="font-racing" style={{ fontSize: '1.35rem', fontWeight: 900, color: '#34d399' }}>
              {activeSample.throttlePct}%
            </div>
            <div className="apx-progress">
              <div
                className="apx-progress__fill"
                style={{ width: `${activeSample.throttlePct}%`, background: '#34d399' }}
              />
            </div>
          </div>

          <div className="apx-inset apx-stack-sm">
            <span className="apx-metric-label">Brake Pressure</span>
            <div className="font-racing" style={{ fontSize: '1.35rem', fontWeight: 900, color: '#f87171' }}>
              {activeSample.brakePct}%
            </div>
            <div className="apx-progress">
              <div
                className="apx-progress__fill"
                style={{ width: `${activeSample.brakePct}%`, background: 'var(--accent-red)' }}
              />
            </div>
          </div>

          <div className="apx-inset apx-stack-sm">
            <span className="apx-metric-label">Current Gear</span>
            <div className="font-racing" style={{ fontSize: '1.45rem', fontWeight: 900, color: '#fff' }}>
              G{activeSample.gear}
            </div>
            <span className="font-mono apx-muted" style={{ fontSize: '0.67rem' }}>
              8-Speed Sequential
            </span>
          </div>

          <div className="apx-inset apx-stack-sm">
            <span className="apx-metric-label">Lap Progress</span>
            <div className="font-racing" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
              {Math.round(activeSample.progress * 100)}%
            </div>
            <span className="font-mono apx-muted" style={{ fontSize: '0.67rem' }}>
              {activeSample.distanceMeters} m / {FICTIONAL_CIRCUIT_INFO.lengthMeters} m
            </span>
          </div>

          <div className="apx-inset apx-stack-sm">
            <span className="apx-metric-label">Track Segment</span>
            <div className="font-racing apx-clamp-1" style={{ fontSize: '0.88rem', fontWeight: 700, color: activeSample.segmentColor }}>
              S{activeSample.segmentNumber}: {activeSample.segmentName}
            </div>
            <span className="font-mono apx-muted" style={{ fontSize: '0.67rem' }}>
              Elapsed: {formatTelemetryLapTime(currentElapsedSec)}
            </span>
          </div>
        </div>
      )}

      {/* Main Synchronized Graph & Stylized Fictional Circuit Map */}
      <div className="apx-telem-main-grid">
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <div>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Synchronized Multi-Channel Plot</span>
              <h2 className="font-racing" style={{ fontSize: '1rem', margin: '2px 0 0', color: '#fff' }}>
                Speed, Throttle &amp; Brake Telemetry
              </h2>
            </div>
            <Badge variant="cyan">{primaryData.profile.name}</Badge>
          </div>

          <TelemetryGraph
            samples={primaryData.samples}
            compareSamples={compareEnabled ? compareData.samples : null}
            compareProfileName={compareEnabled ? compareData.profile.shortName : null}
            progress={progress}
            channels={channels}
            onToggleChannel={handleToggleChannel}
            onSelectProgress={handleScrub}
          />
        </Card>

        <Card className="apx-stack-md">
          <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <div>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Fictional Circuit Visualization</span>
              <h2 className="font-racing" style={{ fontSize: '1rem', margin: '2px 0 0', color: '#fff' }}>
                ApexRing International
              </h2>
            </div>
            <Badge variant="amber">FICTIONAL</Badge>
          </div>

          <TelemetryTrackMap
            progress={progress}
            activeSegmentNumber={activeSample?.segmentNumber || 1}
            onSelectSegment={handleScrub}
          />
        </Card>
      </div>

      {/* Driving Analysis & Two-Profile Comparison */}
      <div className="apx-grid apx-grid--2">
        {/* Selected Profile Summary */}
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span className="apx-eyebrow" style={{ margin: 0 }}>Single-Lap Summary</span>
              <h2 className="apx-section-title">Driving Profile Analysis</h2>
            </div>
            <Badge variant="cyan">{primaryData.profile.shortName}</Badge>
          </div>

          <div className="apx-grid apx-grid--4">
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Max Speed</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: 'var(--accent-cyan)' }}>
                {primaryAnalysis.maxSpeedKmh} km/h
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Min Corner</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: '#fff' }}>
                {primaryAnalysis.minCornerSpeedKmh} km/h
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Avg Speed</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: '#fff' }}>
                {primaryAnalysis.averageSpeedKmh} km/h
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Est. Lap Time</span>
              <strong className="font-racing" style={{ fontSize: '0.96rem', color: '#34d399' }}>
                {formatTelemetryLapTime(primaryAnalysis.estimatedLapTimeSec)}
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Full Throttle</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: '#34d399' }}>
                {primaryAnalysis.fullThrottlePct}%
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Braking Share</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: '#f87171' }}>
                {primaryAnalysis.brakingPct}%
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Heavy Brake Zones</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: '#fbbf24' }}>
                {primaryAnalysis.heavyBrakingZones}
              </strong>
            </div>
            <div className="apx-inset apx-stack-sm">
              <span className="apx-metric-label">Max Gear</span>
              <strong className="font-racing" style={{ fontSize: '1rem', color: '#fff' }}>
                Gear {primaryAnalysis.maxGear}
              </strong>
            </div>
          </div>
        </Card>

        {/* Fictional Profile Comparison */}
        <Card className="apx-stack-md">
          <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
            <div className="apx-row" style={{ gap: '8px' }}>
              <GitCompare size={16} style={{ color: 'var(--accent-amber)' }} />
              <div>
                <span className="apx-eyebrow" style={{ margin: 0 }}>Simulated Comparison</span>
                <h2 className="apx-section-title">Compare Driving Profiles</h2>
              </div>
            </div>

            <Button
              size="sm"
              variant={compareEnabled ? 'cyan' : 'ghost'}
              onClick={() => {
                f1Audio.playClick();
                setCompareEnabled(!compareEnabled);
              }}
            >
              {compareEnabled ? 'Overlay On' : 'Overlay Off'}
            </Button>
          </div>

          <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
            <span className="apx-label" style={{ margin: 0 }}>Compare Against:</span>
            {TELEMETRY_PROFILES.filter((p) => p.id !== primaryProfileId).map((prof) => (
              <Button
                key={prof.id}
                size="sm"
                variant={compareProfileId === prof.id ? 'primary' : 'secondary'}
                onClick={() => {
                  f1Audio.playClick();
                  setCompareProfileId(prof.id);
                }}
              >
                {prof.shortName}
              </Button>
            ))}
          </div>

          <div className="apx-stack-sm">
            {[
              {
                label: 'Estimated Lap Time',
                a: formatTelemetryLapTime(primaryAnalysis.estimatedLapTimeSec),
                b: formatTelemetryLapTime(compareAnalysis.estimatedLapTimeSec),
                delta: `${comparison.deltas.lapTimeSec >= 0 ? '+' : ''}${comparison.deltas.lapTimeSec.toFixed(3)}s`
              },
              {
                label: 'Maximum Speed',
                a: `${primaryAnalysis.maxSpeedKmh} km/h`,
                b: `${compareAnalysis.maxSpeedKmh} km/h`,
                delta: `${comparison.deltas.maxSpeedKmh >= 0 ? '+' : ''}${comparison.deltas.maxSpeedKmh} km/h`
              },
              {
                label: 'Average Speed',
                a: `${primaryAnalysis.averageSpeedKmh} km/h`,
                b: `${compareAnalysis.averageSpeedKmh} km/h`,
                delta: `${comparison.deltas.avgSpeedKmh >= 0 ? '+' : ''}${comparison.deltas.avgSpeedKmh} km/h`
              },
              {
                label: 'Full-Throttle %',
                a: `${primaryAnalysis.fullThrottlePct}%`,
                b: `${compareAnalysis.fullThrottlePct}%`,
                delta: `${comparison.deltas.fullThrottlePct >= 0 ? '+' : ''}${comparison.deltas.fullThrottlePct}%`
              },
              {
                label: 'Braking %',
                a: `${primaryAnalysis.brakingPct}%`,
                b: `${compareAnalysis.brakingPct}%`,
                delta: `${comparison.deltas.brakingPct >= 0 ? '+' : ''}${comparison.deltas.brakingPct}%`
              },
              {
                label: 'Heavy Braking Zones',
                a: `${primaryAnalysis.heavyBrakingZones}`,
                b: `${compareAnalysis.heavyBrakingZones}`,
                delta: `${comparison.deltas.heavyZones >= 0 ? '+' : ''}${comparison.deltas.heavyZones}`
              }
            ].map((row) => (
              <div key={row.label} className="apx-telem-compare-row font-mono">
                <span className="apx-muted" style={{ fontSize: '0.73rem' }}>{row.label}</span>
                <span style={{ color: 'var(--accent-cyan)', fontSize: '0.75rem', fontWeight: 700 }}>{row.a}</span>
                <span style={{ color: '#fbbf24', fontSize: '0.75rem' }}>{row.b}</span>
                <Badge variant="neutral">{row.delta}</Badge>
              </div>
            ))}
          </div>

          <p className="apx-muted" style={{ margin: 0, fontSize: '0.72rem' }}>
            Comparison reflects locally generated simulated profiles ({primaryData.profile.shortName} vs. {compareData.profile.shortName})—not real drivers or physical lap timing.
          </p>
        </Card>
      </div>

      {/* Educational Explanations */}
      <section className="apx-stack-md">
        <div>
          <span className="apx-eyebrow">Telemetry Interpretation</span>
          <h2 className="apx-section-title">Reading Braking, Throttle, Cornering &amp; Gear Traces</h2>
        </div>

        <div className="apx-grid apx-grid--4">
          {TELEMETRY_EDUCATION_CARDS.map((card) => (
            <Card key={card.id} padding="sm" hover className="apx-stack-sm">
              <div className="apx-row" style={{ gap: '6px' }}>
                <BookOpen size={14} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                <div className="font-racing" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fff' }}>
                  {card.title}
                </div>
              </div>
              <p className="apx-muted" style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.5 }}>
                {card.summary}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
