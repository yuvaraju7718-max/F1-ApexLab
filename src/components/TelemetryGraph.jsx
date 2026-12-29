import React, { useRef } from 'react';
import { TELEMETRY_SEGMENTS, FICTIONAL_CIRCUIT_INFO } from '../data/telemetrySimulation';

const CYAN = '#00d2be';
const EMERALD = '#34d399';
const RED = '#e10600';
const AMBER = '#f59e0b';

/**
 * Interactive SVG Multi-Channel Telemetry Graph (Speed, Throttle, Brake)
 * with segment markers, comparison speed overlay, and click-to-seek cursor.
 */
export function TelemetryGraph({
  samples = [],
  compareSamples = null,
  compareProfileName = null,
  progress = 0,
  channels = { speed: true, throttle: true, brake: true },
  onToggleChannel,
  onSelectProgress
}) {
  const svgRef = useRef(null);

  const width = 740;
  const height = 285;
  const padLeft = 54;
  const padRight = 48;
  const padTop = 34;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minSpeed = 50;
  const maxSpeed = 350;

  const xForNorm = (t) => padLeft + Math.max(0, Math.min(1, t)) * plotW;
  const yForSpeed = (kmh) =>
    padTop + plotH - ((Math.max(minSpeed, Math.min(maxSpeed, kmh)) - minSpeed) / (maxSpeed - minSpeed)) * plotH;
  const yForPct = (pct) =>
    padTop + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH;

  const buildPolyline = (list, valueAccessor, yMapper) =>
    list
      .map((pt) => `${xForNorm(pt.progress).toFixed(1)},${yMapper(valueAccessor(pt)).toFixed(1)}`)
      .join(' ');

  const speedPoints = channels.speed && samples.length ? buildPolyline(samples, (p) => p.speedKmh, yForSpeed) : '';
  const compareSpeedPoints =
    channels.speed && compareSamples?.length
      ? buildPolyline(compareSamples, (p) => p.speedKmh, yForSpeed)
      : '';
  const throttlePoints =
    channels.throttle && samples.length ? buildPolyline(samples, (p) => p.throttlePct, yForPct) : '';
  const brakePoints =
    channels.brake && samples.length ? buildPolyline(samples, (p) => p.brakePct, yForPct) : '';

  const handleSvgSelect = (clientX) => {
    if (!svgRef.current || !onSelectProgress) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width) return;
    const viewX = ((clientX - rect.left) / rect.width) * width;
    const nextProgress = Math.max(0, Math.min(1, (viewX - padLeft) / plotW));
    onSelectProgress(nextProgress);
  };

  const cursorX = xForNorm(progress);
  const activeIdx = samples.length
    ? Math.round(Math.max(0, Math.min(1, progress)) * (samples.length - 1))
    : 0;
  const activeSample = samples[activeIdx] || null;

  const speedTicks = [50, 125, 200, 275, 350];
  const distanceTicks = [0, 1200, 2400, 3600, 4800];

  return (
    <div className="apx-stack-sm">
      {/* Channel Toggle Bar */}
      <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
        <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onToggleChannel?.('speed')}
            className={`apx-telem-chan-btn ${channels.speed ? 'is-on' : ''}`.trim()}
            style={{ '--chan-color': CYAN }}
          >
            <span className="apx-telem-dot" style={{ background: CYAN }} />
            <span>Speed (km/h)</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleChannel?.('throttle')}
            className={`apx-telem-chan-btn ${channels.throttle ? 'is-on' : ''}`.trim()}
            style={{ '--chan-color': EMERALD }}
          >
            <span className="apx-telem-dot" style={{ background: EMERALD }} />
            <span>Throttle (%)</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleChannel?.('brake')}
            className={`apx-telem-chan-btn ${channels.brake ? 'is-on' : ''}`.trim()}
            style={{ '--chan-color': RED }}
          >
            <span className="apx-telem-dot" style={{ background: RED }} />
            <span>Brake (%)</span>
          </button>

          {compareProfileName && channels.speed && (
            <span className="apx-telem-compare-legend">
              <span className="apx-telem-dash-line" />
              <span>{compareProfileName} Speed</span>
            </span>
          )}
        </div>

        <span className="font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
          Click anywhere on graph to scrub lap position
        </span>
      </div>

      {/* Responsive SVG Multi-Channel Plot */}
      <div className="apx-tech-diagram-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="apx-tech-svg"
          role="img"
          aria-label="Synchronized F1 telemetry graph displaying speed, throttle, and brake channels"
          style={{ cursor: 'crosshair' }}
          onClick={(e) => handleSvgSelect(e.clientX)}
        >
          <rect width={width} height={height} rx="10" fill="rgba(7, 9, 15, 0.84)" />

          {/* Header Hint */}
          <text x={padLeft} y="18" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            FICTIONAL TELEMETRY TRACE • {FICTIONAL_CIRCUIT_INFO.lengthKm.toFixed(1)} KM LAP DISTANCE
          </text>

          {/* Segment Dividers & Labels */}
          {TELEMETRY_SEGMENTS.map((seg) => {
            const x1 = xForNorm(seg.startNorm);
            const x2 = xForNorm(seg.endNorm);
            const midX = (x1 + x2) / 2;
            return (
              <g key={seg.id}>
                <line
                  x1={x1}
                  y1={padTop}
                  x2={x1}
                  y2={padTop + plotH}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="3 4"
                />
                <text
                  x={midX}
                  y={padTop - 6}
                  textAnchor="middle"
                  fill={seg.color}
                  fontSize="8.2"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  S{seg.number}
                </text>
              </g>
            );
          })}

          {/* Horizontal Speed Gridlines + Dual Y-Axis Labels */}
          {speedTicks.map((spd, idx) => {
            const y = yForSpeed(spd);
            const pctTick = idx * 25;
            return (
              <g key={spd}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill={CYAN}
                  fontSize="8.8"
                  fontFamily="monospace"
                >
                  {spd}
                </text>
                <text
                  x={width - padRight + 8}
                  y={y + 3}
                  textAnchor="start"
                  fill="#94a3b8"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {pctTick}%
                </text>
              </g>
            );
          })}

          {/* Left & Right Axis Headers */}
          <text x="12" y={padTop + plotH / 2} transform={`rotate(-90 12 ${padTop + plotH / 2})`} textAnchor="middle" fill={CYAN} fontSize="8.5" fontFamily="monospace">
            SPEED (KM/H)
          </text>
          <text x={width - 10} y={padTop + plotH / 2} transform={`rotate(90 ${width - 10} ${padTop + plotH / 2})`} textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            PEDALS (%)
          </text>

          {/* X-Axis Distance Labels */}
          {distanceTicks.map((m) => {
            const x = xForNorm(m / FICTIONAL_CIRCUIT_INFO.lengthMeters);
            return (
              <text
                key={m}
                x={x}
                y={padTop + plotH + 16}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="8.8"
                fontFamily="monospace"
              >
                {m}m
              </text>
            );
          })}
          <text x={padLeft + plotW / 2} y={height - 6} textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
            LAP DISTANCE (METERS)
          </text>

          {/* Channel Traces */}
          {throttlePoints && (
            <polyline
              fill="none"
              stroke={EMERALD}
              strokeWidth="1.9"
              opacity="0.88"
              points={throttlePoints}
            />
          )}
          {brakePoints && (
            <polyline
              fill="none"
              stroke={RED}
              strokeWidth="2.1"
              opacity="0.92"
              points={brakePoints}
            />
          )}
          {compareSpeedPoints && (
            <polyline
              fill="none"
              stroke={AMBER}
              strokeWidth="2"
              strokeDasharray="6 4"
              opacity="0.85"
              points={compareSpeedPoints}
            />
          )}
          {speedPoints && (
            <polyline
              fill="none"
              stroke={CYAN}
              strokeWidth="2.5"
              strokeLinejoin="round"
              points={speedPoints}
            />
          )}

          {/* Active Playback Cursor & Channel Intersection Dots */}
          <line
            x1={cursorX}
            y1={padTop}
            x2={cursorX}
            y2={padTop + plotH}
            stroke={AMBER}
            strokeWidth="1.8"
          />
          {activeSample && channels.speed && (
            <circle cx={cursorX} cy={yForSpeed(activeSample.speedKmh)} r="4.2" fill={CYAN} stroke="#07090f" strokeWidth="1.5" />
          )}
          {activeSample && channels.throttle && (
            <circle cx={cursorX} cy={yForPct(activeSample.throttlePct)} r="3.6" fill={EMERALD} stroke="#07090f" strokeWidth="1.2" />
          )}
          {activeSample && channels.brake && (
            <circle cx={cursorX} cy={yForPct(activeSample.brakePct)} r="3.6" fill={RED} stroke="#07090f" strokeWidth="1.2" />
          )}
        </svg>
      </div>
    </div>
  );
}
