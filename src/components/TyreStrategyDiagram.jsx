import React from 'react';
import { Flag, Wrench } from 'lucide-react';
import {
  DRY_TYRE_COMPOUNDS,
  buildDegradationCurveData
} from '../data/tyreStrategySimulation';

/**
 * Compact 18-inch SVG tyre badge colored by dry compound.
 */
export function TyreIconSvg({ color = '#ffd500', label = 'M', size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle cx="20" cy="20" r="18" fill="#0d111a" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="14" fill="none" stroke={color} strokeWidth="3.2" />
      <circle cx="20" cy="20" r="9.5" fill="#141a27" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
      <text
        x="20"
        y="23.5"
        textAnchor="middle"
        fill={color}
        fontSize="10"
        fontWeight="800"
        fontFamily="monospace"
      >
        {label}
      </text>
    </svg>
  );
}

/**
 * Reusable Starting Tyre Compound Selector with SVG tyre illustration & educational notes.
 */
export function TyreCompoundSelector({ selectedId, onChange, label = 'Starting Tyre Compound' }) {
  return (
    <div className="apx-stack-sm">
      <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
        <label className="apx-label" style={{ margin: 0 }}>{label}</label>
        <span className="font-mono apx-muted" style={{ fontSize: '0.66rem' }}>
          Illustrative Pace / Wear
        </span>
      </div>

      <div className="apx-strat-compound-grid" role="radiogroup" aria-label={label}>
        {DRY_TYRE_COMPOUNDS.map((comp) => {
          const isSelected = selectedId === comp.id;
          const paceTag =
            comp.initialDeltaSec < 0
              ? `${comp.initialDeltaSec.toFixed(2)}s / lap`
              : comp.initialDeltaSec > 0
              ? `+${comp.initialDeltaSec.toFixed(2)}s / lap`
              : '0.00s ref';
          return (
            <button
              key={comp.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange?.(comp.id)}
              className={`apx-strat-compound-btn ${isSelected ? 'is-selected' : ''}`.trim()}
              style={{ '--comp-color': comp.color }}
            >
              <div className="apx-row" style={{ gap: '9px' }}>
                <TyreIconSvg color={comp.color} label={comp.shortLabel} size={32} />
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div className="font-racing" style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>
                    {comp.name}
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.65rem', color: comp.color }}>
                    {paceTag}
                  </div>
                </div>
              </div>
              <div className="apx-muted" style={{ fontSize: '0.7rem', lineHeight: 1.4, textAlign: 'left' }}>
                {comp.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Responsive Visual Tyre Stint Timeline showing stints, pit stop markers & lap spans.
 */
export function TyreStintTimeline({ stints = [], totalLaps = 58 }) {
  return (
    <div className="apx-stack-md">
      <div className="apx-between" style={{ fontSize: '0.72rem' }}>
        <span className="apx-row font-mono" style={{ gap: '5px', color: '#e2e8f0' }}>
          <Flag size={13} style={{ color: 'var(--accent-cyan)' }} />
          <span>START • LAP 1</span>
        </span>
        <span className="font-mono apx-muted">TOTAL: {totalLaps} LAPS</span>
        <span className="apx-row font-mono" style={{ gap: '5px', color: '#e2e8f0' }}>
          <span>CHEQUERED • LAP {totalLaps}</span>
          <Flag size={13} style={{ color: 'var(--accent-red)' }} />
        </span>
      </div>

      {/* Proportional Stint Bar */}
      <div className="apx-stint-track" role="region" aria-label="Race stint timeline bar">
        {stints.map((stint, idx) => {
          const pct = Math.max(8, (stint.lengthLaps / Math.max(1, totalLaps)) * 100);
          const isLight = stint.compoundId === 'medium' || stint.compoundId === 'hard';
          const textColor = isLight ? '#0b0f18' : '#ffffff';

          return (
            <React.Fragment key={`${stint.stintIndex}-${stint.startLap}`}>
              <div
                className="apx-stint-segment"
                style={{
                  width: `${pct}%`,
                  background: stint.compound.color,
                  color: textColor
                }}
                title={`Stint ${stint.stintIndex}: ${stint.compound.name} (Laps ${stint.startLap}–${stint.endLap}, ${stint.lengthLaps} laps)`}
              >
                <span className="font-racing apx-stint-segment__name">
                  {stint.compound.shortLabel} • {stint.lengthLaps}L
                </span>
                {pct >= 18 && (
                  <span className="font-mono apx-stint-segment__laps">
                    L{stint.startLap}–{stint.endLap}
                  </span>
                )}
              </div>

              {idx < stints.length - 1 && stint.pitInLap && (
                <div className="apx-stint-pit-divider" title={`Pit Stop on Lap ${stint.pitInLap}`}>
                  <span className="apx-stint-pit-tag">P{stint.pitInLap}</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Accessible Responsive Stint Cards (ensures clear readability on narrow screens) */}
      <div className="apx-stint-cards">
        {stints.map((stint) => (
          <div
            key={`card-${stint.stintIndex}`}
            className="apx-stint-card"
            style={{ '--stint-color': stint.compound.color }}
          >
            <div className="apx-between" style={{ gap: '8px' }}>
              <div className="apx-row" style={{ gap: '8px' }}>
                <TyreIconSvg color={stint.compound.color} label={stint.compound.shortLabel} size={26} />
                <div>
                  <div className="font-racing" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                    Stint {stint.stintIndex}: {stint.compound.name}
                  </div>
                  <div className="font-mono apx-muted" style={{ fontSize: '0.67rem' }}>
                    Laps {stint.startLap} – {stint.endLap} ({stint.lengthLaps} laps)
                  </div>
                </div>
              </div>

              {stint.pitInLap ? (
                <span className="apx-stint-pit-badge">
                  <Wrench size={11} />
                  <span>Pit L{stint.pitInLap}</span>
                </span>
              ) : (
                <span className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--accent-cyan)' }}>
                  FINISH
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Lightweight Responsive SVG Tyre Degradation Comparison Graph (no chart library).
 */
export function TyreDegradationGraph({
  curveLaps = 35,
  degradationMultiplier = 1.0
}) {
  const safeLaps = Math.max(12, Math.min(50, Math.floor(curveLaps)));
  const series = buildDegradationCurveData(safeLaps, degradationMultiplier);

  const width = 640;
  const height = 240;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 30;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMaxPenalty = Math.max(
    1.5,
    ...series.flatMap((s) => s.points.map((p) => p.penaltySec))
  );
  const yMax = Math.ceil(rawMaxPenalty * 2) / 2;

  const xForLap = (lap) =>
    padLeft + ((lap - 1) / Math.max(1, safeLaps - 1)) * plotW;
  const yForPenalty = (sec) =>
    padTop + plotH - (sec / yMax) * plotH;

  const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
  const xTickStep = safeLaps <= 20 ? 5 : 10;
  const xTicks = [1];
  for (let l = xTickStep; l < safeLaps; l += xTickStep) xTicks.push(l);
  if (xTicks[xTicks.length - 1] !== safeLaps) xTicks.push(safeLaps);

  return (
    <div className="apx-stack-sm">
      <div className="apx-tech-diagram-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="apx-tech-svg"
          role="img"
          aria-label="Illustrative tyre degradation lap-time penalty graph comparing Soft, Medium, and Hard compounds"
        >
          <rect width={width} height={height} rx="10" fill="rgba(7, 9, 15, 0.8)" />

          {/* Header & Legend */}
          <text x={padLeft} y="18" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            ILLUSTRATIVE DEGRADATION CURVES ({degradationMultiplier.toFixed(2)}× WEAR FACTOR)
          </text>
          <g transform="translate(432, 10)" fontSize="9.5" fontFamily="monospace">
            <line x1="0" y1="4" x2="14" y2="4" stroke="#e10600" strokeWidth="2.5" />
            <text x="18" y="7" fill="#fca5a5">SOFT</text>
            <line x1="56" y1="4" x2="70" y2="4" stroke="#ffd500" strokeWidth="2.5" />
            <text x="74" y="7" fill="#fde047">MED</text>
            <line x1="108" y1="4" x2="122" y2="4" stroke="#f1f5f9" strokeWidth="2.5" />
            <text x="126" y="7" fill="#f1f5f9">HARD</text>
          </g>

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((val, i) => {
            const y = yForPenalty(val);
            return (
              <g key={`y-${i}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray={i === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  +{val.toFixed(1)}s
                </text>
              </g>
            );
          })}

          {/* Vertical Ticks & X Labels */}
          {xTicks.map((lap) => {
            const x = xForLap(lap);
            return (
              <g key={`x-${lap}`}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + plotH}
                  stroke="rgba(255,255,255,0.05)"
                />
                <text
                  x={x}
                  y={padTop + plotH + 15}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  L{lap}
                </text>
              </g>
            );
          })}

          {/* Axes titles */}
          <text
            x={padLeft + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            fill="#64748b"
            fontSize="9"
            fontFamily="monospace"
          >
            STINT LAP NUMBER
          </text>

          {/* Compound Curves */}
          {series.map((s) => {
            const pts = s.points
              .map((p) => `${xForLap(p.lap).toFixed(1)},${yForPenalty(p.penaltySec).toFixed(1)}`)
              .join(' ');
            const lastPt = s.points[s.points.length - 1];
            return (
              <g key={s.compoundId}>
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={pts}
                />
                <circle
                  cx={xForLap(lastPt.lap)}
                  cy={yForPenalty(lastPt.penaltySec)}
                  r="3.5"
                  fill={s.color}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <p className="apx-muted" style={{ margin: 0, fontSize: '0.76rem', lineHeight: 1.45 }}>
        Softer compounds start faster on fresh rubber but accumulate thermal and mechanical tread wear faster per lap; past each compound&apos;s stint threshold, lap-time penalty steepens cleanly (illustrative curves).
      </p>
    </div>
  );
}
