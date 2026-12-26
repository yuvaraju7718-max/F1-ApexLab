import React from 'react';

const CYAN = '#00d2be';
const RED = '#e10600';

/**
 * Interactive Rear Wing DRS Close-Up Schematic + Closed vs Open Comparison.
 * Pure SVG representation so original W14 GLB rear-wing geometry remains intact.
 */
export function DRSRearWing({ drsOpen = false, drsAvailable = true, onToggle }) {
  return (
    <div className="apx-drs-card">
      <div className="apx-drs-stage">
        <svg
          viewBox="0 0 360 190"
          className="apx-tech-svg"
          role="img"
          aria-label={`Rear wing DRS flap schematic showing ${drsOpen ? 'DRS Open' : 'DRS Closed'}`}
        >
          <rect width="360" height="190" rx="10" fill="rgba(7, 9, 15, 0.78)" />

          {/* Header tag inside schematic */}
          <text x="16" y="22" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            W14-ERA REAR WING PROFILE • MAX 85 MM DRS SLOT
          </text>

          {/* Main rear wing endplate backdrop */}
          <path
            d="M 118 46 L 238 42 L 222 154 L 128 154 Z"
            fill="rgba(30, 41, 59, 0.45)"
            stroke="rgba(148, 163, 184, 0.35)"
            strokeWidth="1.4"
          />

          {/* Fixed Lower Mainplane Wing Element */}
          <path
            d="M 122 104 Q 168 112 206 86 L 212 96 Q 166 124 118 114 Z"
            fill="rgba(148, 163, 184, 0.35)"
            stroke="#cbd5e1"
            strokeWidth="1.4"
          />

          {/* Lower Beam Wing Element */}
          <path
            d="M 134 138 Q 176 144 210 132 L 212 140 Q 176 150 134 144 Z"
            fill="rgba(0, 210, 190, 0.16)"
            stroke={CYAN}
            strokeWidth="1.2"
          />

          {/* Upper Movable DRS Flap (rotates around rear hinge near x=224, y=56) */}
          <g
            className="apx-drs-flap"
            style={{
              transformOrigin: '224px 56px',
              transform: drsOpen ? 'rotate(34deg)' : 'rotate(0deg)'
            }}
          >
            <path
              d="M 178 82 Q 204 72 228 50 L 234 58 Q 208 82 182 90 Z"
              fill={drsOpen ? 'rgba(0, 210, 190, 0.32)' : 'rgba(225, 6, 0, 0.28)'}
              stroke={drsOpen ? CYAN : RED}
              strokeWidth="2"
            />
          </g>

          {/* Pivot Actuator Dot */}
          <circle cx="224" cy="56" r="4" fill={drsOpen ? CYAN : RED} />

          {/* Slot gap measurement marker */}
          {drsOpen ? (
            <g>
              <line x1="194" y1="86" x2="194" y2="62" stroke={CYAN} strokeWidth="1.4" strokeDasharray="3 2" />
              <text x="245" y="76" fill={CYAN} fontSize="9.5" fontWeight="700" fontFamily="monospace">
                SLOT OPEN
              </text>
              <text x="245" y="89" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                LOW DRAG FLOW
              </text>
            </g>
          ) : (
            <g>
              <text x="245" y="76" fill={RED} fontSize="9.5" fontWeight="700" fontFamily="monospace">
                HIGH CAMBER
              </text>
              <text x="245" y="89" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                MAX REAR LOAD
              </text>
            </g>
          )}

          {/* Incoming Airflow Streamlines */}
          {drsOpen ? (
            <g stroke={CYAN} strokeWidth="1.9" fill="none" strokeDasharray="6 4" className="apx-svg-flow">
              <path d="M 18 68 L 176 68 L 336 66" />
              <path d="M 18 92 L 176 86 L 336 82" />
              <path d="M 18 122 L 150 124 L 336 116" opacity="0.65" />
            </g>
          ) : (
            <g stroke={RED} strokeWidth="1.9" fill="none" strokeDasharray="6 4" className="apx-svg-flow">
              <path d="M 18 68 Q 145 70 218 52 L 336 32" />
              <path d="M 18 94 Q 150 96 226 68 L 336 48" />
              <path d="M 18 124 Q 155 126 220 112 L 336 96" opacity="0.65" />
            </g>
          )}

          {/* Arrow heads at right */}
          <polygon
            points={drsOpen ? '338,66 330,62 330,70' : '338,32 329,30 331,38'}
            fill={drsOpen ? CYAN : RED}
          />
          <polygon
            points={drsOpen ? '338,82 330,78 330,86' : '338,48 329,46 331,54'}
            fill={drsOpen ? CYAN : RED}
          />
        </svg>
      </div>

      {/* Closed vs Open Side-by-Side Reference */}
      <div className="apx-drs-compare">
        <button
          type="button"
          onClick={() => drsAvailable && onToggle && onToggle(false)}
          className={`apx-drs-state-card ${!drsOpen ? 'is-closed-active' : ''}`.trim()}
          disabled={!drsAvailable}
        >
          <div className="apx-between" style={{ width: '100%' }}>
            <span className="font-racing" style={{ fontSize: '0.76rem', color: '#fff' }}>DRS CLOSED</span>
            <span className="font-mono" style={{ fontSize: '0.64rem', color: RED }}>HIGH DOWNFORCE</span>
          </div>
          <p className="apx-muted" style={{ margin: 0, fontSize: '0.71rem', lineHeight: 1.4 }}>
            Flap steepens airflow upward for maximum rear tyre grip and cornering stability, at higher drag.
          </p>
        </button>

        <button
          type="button"
          onClick={() => drsAvailable && onToggle && onToggle(true)}
          className={`apx-drs-state-card ${drsOpen ? 'is-open-active' : ''}`.trim()}
          disabled={!drsAvailable}
        >
          <div className="apx-between" style={{ width: '100%' }}>
            <span className="font-racing" style={{ fontSize: '0.76rem', color: '#fff' }}>DRS OPEN</span>
            <span className="font-mono" style={{ fontSize: '0.64rem', color: drsAvailable ? CYAN : '#94a3b8' }}>
              {drsAvailable ? 'LOW DRAG' : 'LOCKED IN CORNER'}
            </span>
          </div>
          <p className="apx-muted" style={{ margin: 0, fontSize: '0.71rem', lineHeight: 1.4 }}>
            {drsAvailable
              ? 'Flap flattens to bleed air through the slot, cutting rear drag and rear downforce for straights.'
              : 'Automatically disabled in Cornering Mode to preserve rear-axle grip and prevent spin.'}
          </p>
        </button>
      </div>
    </div>
  );
}
