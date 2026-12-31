import React from 'react';

const PURPLE = '#a78bfa';
const EMERALD = '#34d399';
const CYAN = '#00d2be';
const AMBER = '#f59e0b';
const RED = '#e10600';

/**
 * Responsive SVG Lap Energy Recovery, Deployment & Battery SoC Chart (in MJ).
 */
export function EnergyFlowGraph({ sim }) {
  const segments = sim?.segments || [];
  const capMj = sim?.generation?.batteryCapacityMj || 4.0;

  const width = 680;
  const height = 258;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 34;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yMax = Math.max(
    capMj * 1.12,
    ...segments.map((s) => Math.max(s.endBatteryMj, s.recoveredMj, s.deployedMj))
  );
  const yMaxClean = Math.ceil(yMax * 2) / 2;

  const colW = plotW / Math.max(1, segments.length);
  const yForMj = (mj) => padTop + plotH - (Math.max(0, mj) / yMaxClean) * plotH;
  const xCenterForIdx = (i) => padLeft + colW * (i + 0.5);

  const batteryLinePts = segments
    .map((s, i) => `${xCenterForIdx(i).toFixed(1)},${yForMj(s.endBatteryMj).toFixed(1)}`)
    .join(' ');

  const yTicks = [0, yMaxClean * 0.25, yMaxClean * 0.5, yMaxClean * 0.75, yMaxClean];

  return (
    <div className="apx-stack-md">
      {/* Live Final Battery State-of-Charge Bar */}
      <div className="apx-inset apx-stack-sm">
        <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
          <span className="apx-label" style={{ margin: 0 }}>
            End-of-Lap Battery State of Charge (SoC)
          </span>
          <div className="apx-row font-mono" style={{ gap: '10px', fontSize: '0.76rem' }}>
            <span className="apx-muted">Start: {sim?.initialSocPct}% ({sim?.initialEnergyMj?.toFixed(2)} MJ)</span>
            <strong style={{ color: PURPLE }}>
              Finish: {sim?.finalSocPct?.toFixed(1)}% ({sim?.finalEnergyMj?.toFixed(2)} / {capMj.toFixed(1)} MJ)
            </strong>
          </div>
        </div>
        <div className="apx-progress" style={{ height: '10px' }}>
          <div
            className="apx-progress__fill"
            style={{
              width: `${Math.max(0, Math.min(100, sim?.finalSocPct || 0))}%`,
              background: 'linear-gradient(90deg, #7c3aed, #a78bfa, #00d2be)'
            }}
          />
        </div>
      </div>

      {/* SVG Energy Flow Chart */}
      <div className="apx-tech-diagram-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="apx-tech-svg"
          role="img"
          aria-label="Lap segment energy balance graph showing battery state of charge, recovered energy, and deployed energy in megajoules"
        >
          <rect width={width} height={height} rx="10" fill="rgba(7, 9, 15, 0.85)" />

          {/* Title & Legend */}
          <text x={padLeft} y="19" fill="#94a3b8" fontSize="9.2" fontFamily="monospace">
            SEGMENT ENERGY BALANCE (MJ) • {sim?.generation?.shortName?.toUpperCase()}
          </text>
          <g transform="translate(390, 19)" fontSize="8.8" fontFamily="monospace">
            <text x="0" y="0" fill={PURPLE}>● BATTERY (MJ)</text>
            <text x="92" y="0" fill={EMERALD}>■ RECOVERED</text>
            <text x="172" y="0" fill={CYAN}>■ DEPLOYED</text>
          </g>

          {/* Horizontal Y-Axis Gridlines */}
          {yTicks.map((val, idx) => {
            const y = yForMj(val);
            return (
              <g key={`ytick-${idx}`}>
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
                  fill="#94a3b8"
                  fontSize="8.8"
                  fontFamily="monospace"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          <text
            x="14"
            y={padTop + plotH / 2}
            transform={`rotate(-90 14 ${padTop + plotH / 2})`}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="8.5"
            fontFamily="monospace"
          >
            ENERGY (MJ)
          </text>

          {/* Battery Capacity Reference Line */}
          <line
            x1={padLeft}
            y1={yForMj(capMj)}
            x2={width - padRight}
            y2={yForMj(capMj)}
            stroke={PURPLE}
            strokeWidth="1.5"
            strokeDasharray="6 4"
            opacity="0.75"
          />
          <text
            x={width - padRight - 4}
            y={yForMj(capMj) - 5}
            textAnchor="end"
            fill={PURPLE}
            fontSize="8.2"
            fontFamily="monospace"
          >
            ES CAPACITY LIMIT: {capMj.toFixed(1)} MJ
          </text>

          {/* Per-Segment Paired Bars (Recovered & Deployed) */}
          {segments.map((seg, idx) => {
            const cx = xCenterForIdx(idx);
            const barW = Math.min(18, colW * 0.24);
            const recH = (seg.recoveredMj / yMaxClean) * plotH;
            const depH = (seg.deployedMj / yMaxClean) * plotH;
            const baseLineY = padTop + plotH;

            return (
              <g key={seg.id}>
                {/* Recovered Energy Bar */}
                <rect
                  x={cx - barW - 2}
                  y={baseLineY - recH}
                  width={barW}
                  height={Math.max(1.5, recH)}
                  rx="2"
                  fill={EMERALD}
                  opacity="0.88"
                />
                {/* Deployed Energy Bar */}
                <rect
                  x={cx + 2}
                  y={baseLineY - depH}
                  width={barW}
                  height={Math.max(1.5, depH)}
                  rx="2"
                  fill={CYAN}
                  opacity="0.88"
                />

                {/* Overflow / Clipping Badges */}
                {seg.unusedRecoveryMj > 0.02 && (
                  <circle cx={cx - barW / 2 - 2} cy={baseLineY - recH - 6} r="3.2" fill={AMBER} />
                )}
                {seg.unmetDemandMj > 0.02 && (
                  <circle cx={cx + barW / 2 + 2} cy={baseLineY - depH - 6} r="3.2" fill={RED} />
                )}

                {/* X-Axis Labels */}
                <text
                  x={cx}
                  y={baseLineY + 15}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="8.4"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  S{seg.number}
                </text>
                <text
                  x={cx}
                  y={baseLineY + 27}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  {seg.shortName}
                </text>
              </g>
            );
          })}

          {/* Battery Energy State Polyline */}
          {batteryLinePts && (
            <polyline
              fill="none"
              stroke={PURPLE}
              strokeWidth="2.6"
              strokeLinejoin="round"
              points={batteryLinePts}
            />
          )}
          {segments.map((seg, idx) => (
            <circle
              key={`bat-${seg.id}`}
              cx={xCenterForIdx(idx)}
              cy={yForMj(seg.endBatteryMj)}
              r="3.8"
              fill={PURPLE}
              stroke="#07090f"
              strokeWidth="1.4"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
