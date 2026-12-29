import React, { useMemo } from 'react';
import {
  FICTIONAL_CIRCUIT_INFO,
  buildSegmentSvgPaths,
  getCircuitPointAtProgress
} from '../data/telemetrySimulation';

/**
 * Stylized Fictional Circuit Map (ApexRing International).
 * Renders color-coded driving zones, numbered segments, Start/Finish line,
 * and live animated car position marker synchronized with playback progress.
 */
export function TelemetryTrackMap({
  progress = 0,
  activeSegmentNumber = 1,
  onSelectSegment
}) {
  const segmentPaths = useMemo(() => buildSegmentSvgPaths(), []);
  const carPos = getCircuitPointAtProgress(progress);
  const startPos = getCircuitPointAtProgress(0);

  return (
    <div className="apx-stack-sm">
      <div className="apx-tech-diagram-wrap">
        <svg
          viewBox="0 0 560 265"
          className="apx-tech-svg"
          role="img"
          aria-label="Fictional stylized racing circuit map with color-coded driving zones and live car marker"
        >
          <rect width="560" height="265" rx="10" fill="rgba(7, 9, 15, 0.84)" />

          {/* Clear Fictional Label */}
          <text x="16" y="20" fill="#94a3b8" fontSize="9.2" fontFamily="monospace">
            FICTIONAL TRACK MAP: {FICTIONAL_CIRCUIT_INFO.name.toUpperCase()}
          </text>

          {/* Outer Asphalt Base Ribbon */}
          {segmentPaths.map((seg) => (
            <path
              key={`base-${seg.id}`}
              d={seg.d}
              fill="none"
              stroke="rgba(30, 41, 59, 0.9)"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Color-Coded Driving Segments */}
          {segmentPaths.map((seg) => {
            const isCurrent = seg.number === activeSegmentNumber;
            return (
              <path
                key={seg.id}
                d={seg.d}
                fill="none"
                stroke={seg.color}
                strokeWidth={isCurrent ? 6.5 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isCurrent ? 1 : 0.72}
                style={{ cursor: onSelectSegment ? 'pointer' : 'default' }}
                onClick={() => onSelectSegment?.(seg.startNorm)}
              />
            );
          })}

          {/* Start / Finish Gantry Marker */}
          <line
            x1={startPos.x}
            y1={startPos.y - 12}
            x2={startPos.x}
            y2={startPos.y + 12}
            stroke="#ffffff"
            strokeWidth="3"
          />
          <text
            x={startPos.x}
            y={startPos.y + 24}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="monospace"
          >
            S/F LINE
          </text>

          {/* Numbered Segment Badges */}
          {segmentPaths.map((seg) => {
            const isCurrent = seg.number === activeSegmentNumber;
            return (
              <g
                key={`badge-${seg.id}`}
                onClick={() => onSelectSegment?.(seg.startNorm)}
                style={{ cursor: onSelectSegment ? 'pointer' : 'default' }}
              >
                <circle
                  cx={seg.labelX}
                  cy={seg.labelY}
                  r={isCurrent ? 10.5 : 9}
                  fill="#07090f"
                  stroke={seg.color}
                  strokeWidth={isCurrent ? 2.2 : 1.3}
                />
                <text
                  x={seg.labelX}
                  y={seg.labelY + 3.2}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="8.5"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {seg.number}
                </text>
              </g>
            );
          })}

          {/* Synchronized Car Position Marker */}
          <circle
            cx={carPos.x}
            cy={carPos.y}
            r="12"
            fill="rgba(245, 158, 11, 0.28)"
          />
          <circle
            cx={carPos.x}
            cy={carPos.y}
            r="6.2"
            fill="#f59e0b"
            stroke="#ffffff"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Compact Zone Legend + Segment Click Pills */}
      <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
        {segmentPaths.map((seg) => {
          const isCurrent = seg.number === activeSegmentNumber;
          return (
            <button
              key={`pill-${seg.id}`}
              type="button"
              onClick={() => onSelectSegment?.(seg.startNorm)}
              className={`apx-telem-seg-pill ${isCurrent ? 'is-active' : ''}`.trim()}
              style={{ '--seg-color': seg.color }}
            >
              <span className="apx-telem-dot" style={{ background: seg.color }} />
              <span>{seg.number}. {seg.shortName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
