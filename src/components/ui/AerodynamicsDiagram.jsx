import React from 'react';
import { GROUND_EFFECT_STEPS } from '../../utils/aerodynamicsSimulation';

const CYAN = '#00d2be';
const RED = '#e10600';

export const AERO_REGIONS = [
  { id: 'front-wing', label: 'Front Wing', note: 'Sets initial front downforce and pushes turbulent wake outside front tyres.' },
  { id: 'nose', label: 'Nose', note: 'Splits clean stagnation air cleanly over the chassis and down beneath the floor bib.' },
  { id: 'cockpit', label: 'Cockpit & Halo', note: 'Titanium Halo fairing and cockpit surround guide air smoothly into the upper airbox.' },
  { id: 'sidepods', label: 'Sidepods', note: 'Deep undercuts and downwash ramps channel high-energy air toward the rear floor and beam.' },
  { id: 'engine-cover', label: 'Engine Cover', note: 'Tapered bodywork & shark fin stabilize airflow heading toward the rear wing assembly.' },
  { id: 'rear-wing', label: 'Rear Wing & DRS', note: 'Generates high-speed rear grip; DRS upper flap pivots flat on straights to shed drag.' },
  { id: 'venturi', label: 'Underfloor & Venturi', note: 'Twin floor tunnels accelerate air underneath to create low-pressure ground-effect suction.' }
];

/**
 * Interactive Responsive Side-View F1 Airflow Diagram.
 * Streamline speed updates smoothly with simulated car velocity (80 - 350 km/h).
 */
export function AerodynamicsFlowDiagram({
  speedKmh = 200,
  airflowSpeedFactor = 0.44,
  drsOpen = false,
  showAirflow = true,
  highlightRegion = 'rear-wing',
  onSelectRegion
}) {
  const animSeconds = (1.85 - airflowSpeedFactor * 1.3).toFixed(2);
  const flowStyle = { animationDuration: `${animSeconds}s` };
  const is = (id) => highlightRegion === id;

  const regionStroke = (id, tone = 'cyan') => {
    if (!is(id)) return 'rgba(148, 163, 184, 0.35)';
    return tone === 'red' ? RED : CYAN;
  };
  const regionFill = (id, tone = 'cyan') => {
    if (!is(id)) return 'rgba(15, 23, 42, 0.78)';
    return tone === 'red' ? 'rgba(225, 6, 0, 0.24)' : 'rgba(0, 210, 190, 0.22)';
  };

  return (
    <div className="apx-tech-diagram-wrap">
      <svg
        viewBox="0 0 760 280"
        className="apx-tech-svg"
        role="img"
        aria-label="Simplified interactive F1 car aerodynamic airflow illustration"
      >
        <defs>
          <pattern id="apxAeroGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="760" height="280" rx="12" fill="rgba(7, 9, 15, 0.8)" />
        <rect width="760" height="280" rx="12" fill="url(#apxAeroGrid)" />

        {/* Disclaimer Header */}
        <text x="18" y="22" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          SIMPLIFIED ENGINEERING ILLUSTRATION (NOT CFD) • SPEED: {speedKmh} KM/H • DRS: {drsOpen ? 'OPEN' : 'CLOSED'}
        </text>
        <text x="588" y="22" fill={CYAN} fontSize="9.5" fontFamily="monospace">
          CLICK ZONES TO INSPECT
        </text>

        {/* Ground Asphalt Line */}
        <line x1="20" y1="228" x2="740" y2="228" stroke="rgba(255,255,255,0.24)" strokeWidth="2" />

        {/* Animated Airflow Streamlines (Toggleable + Speed-Scaled) */}
        {showAirflow && (
          <g>
            {/* High upper streamlines over nose/cockpit/engine cover */}
            <path
              d="M 18 148 Q 95 140 165 130 T 330 112 T 490 100 T 620 88 L 742 74"
              fill="none" stroke={CYAN} strokeWidth="1.9" strokeDasharray="10 6"
              className="apx-svg-flow" style={flowStyle} opacity="0.82"
            />
            <path
              d="M 18 168 Q 108 158 188 150 T 360 132 T 520 120 T 636 106 L 742 96"
              fill="none" stroke={CYAN} strokeWidth="1.7" strokeDasharray="8 6"
              className="apx-svg-flow" style={flowStyle} opacity="0.65"
            />
            {/* Mid sidepod downwash flow */}
            <path
              d="M 18 192 Q 125 186 235 178 Q 375 166 492 184 L 635 174 L 742 158"
              fill="none" stroke={CYAN} strokeWidth="1.8" strokeDasharray="9 5"
              className="apx-svg-flow" style={flowStyle} opacity="0.72"
            />
            {/* Rear Wing Wake Streamline reacting directly to DRS Open vs Closed */}
            <path
              d={
                drsOpen
                  ? 'M 552 104 L 642 102 L 742 100'
                  : 'M 552 104 Q 608 100 648 80 L 742 54'
              }
              fill="none"
              stroke={drsOpen ? CYAN : RED}
              strokeWidth="2.4"
              strokeDasharray="7 4"
              className="apx-svg-flow"
              style={flowStyle}
            />
            {/* Venturi Underfloor High-Speed Suction Flow */}
            <path
              d="M 24 214 L 222 222 L 486 222 L 605 198 L 742 184"
              fill="none" stroke={RED} strokeWidth="2.4" strokeDasharray="8 4"
              className="apx-svg-flow" style={flowStyle}
            />

            {/* Direction Arrows */}
            <polygon points="108,144 98,140 100,148" fill={CYAN} />
            <polygon points="440,124 430,120 432,128" fill={CYAN} />
            <polygon points="365,222 354,218 354,226" fill={RED} />
            <polygon
              points={drsOpen ? '732,100 722,96 722,104' : '732,56 721,55 724,63'}
              fill={drsOpen ? CYAN : RED}
            />
          </g>
        )}

        {/* Nose & Monocoque */}
        <g onClick={() => onSelectRegion?.('nose')} style={{ cursor: 'pointer' }}>
          <path
            d="M 102 198 L 195 174 L 265 162 L 265 204 L 106 206 Z"
            fill={regionFill('nose')}
            stroke={regionStroke('nose')}
            strokeWidth={is('nose') ? 2.2 : 1.3}
          />
          <text x="148" y="160" fill={is('nose') ? CYAN : '#94a3b8'} fontSize="9.5" fontFamily="monospace" fontWeight="700">NOSE</text>
        </g>

        {/* Front Wing */}
        <g onClick={() => onSelectRegion?.('front-wing')} style={{ cursor: 'pointer' }}>
          <path
            d="M 64 202 L 132 190 L 136 212 L 58 214 Z"
            fill={regionFill('front-wing')}
            stroke={regionStroke('front-wing')}
            strokeWidth={is('front-wing') ? 2.3 : 1.4}
          />
          <text x="48" y="246" fill={is('front-wing') ? CYAN : '#cbd5e1'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            FRONT WING
          </text>
        </g>

        {/* Cockpit & Halo */}
        <g onClick={() => onSelectRegion?.('cockpit')} style={{ cursor: 'pointer' }}>
          <path
            d="M 265 162 L 325 144 Q 352 138 368 150 L 372 168 L 265 168 Z"
            fill={regionFill('cockpit')}
            stroke={regionStroke('cockpit')}
            strokeWidth={is('cockpit') ? 2.2 : 1.3}
          />
          <text x="275" y="135" fill={is('cockpit') ? CYAN : '#94a3b8'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            COCKPIT / HALO
          </text>
        </g>

        {/* Engine Cover & Airbox */}
        <g onClick={() => onSelectRegion?.('engine-cover')} style={{ cursor: 'pointer' }}>
          <path
            d="M 368 150 L 424 126 L 542 146 L 575 184 L 485 186 L 372 168 Z"
            fill={regionFill('engine-cover')}
            stroke={regionStroke('engine-cover')}
            strokeWidth={is('engine-cover') ? 2.2 : 1.3}
          />
          <text x="424" y="116" fill={is('engine-cover') ? CYAN : '#94a3b8'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            ENGINE COVER
          </text>
        </g>

        {/* Sidepods */}
        <g onClick={() => onSelectRegion?.('sidepods')} style={{ cursor: 'pointer' }}>
          <path
            d="M 265 168 L 448 168 L 514 198 L 486 208 L 265 206 Z"
            fill={regionFill('sidepods')}
            stroke={regionStroke('sidepods')}
            strokeWidth={is('sidepods') ? 2.2 : 1.3}
          />
          <text x="342" y="192" fill={is('sidepods') ? CYAN : '#e2e8f0'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            SIDEPODS
          </text>
        </g>

        {/* Underfloor & Venturi Tunnels */}
        <g onClick={() => onSelectRegion?.('venturi')} style={{ cursor: 'pointer' }}>
          <path
            d="M 218 206 L 538 206 L 598 186 L 604 198 L 532 220 L 214 220 Z"
            fill={regionFill('venturi', 'red')}
            stroke={regionStroke('venturi', 'red')}
            strokeWidth={is('venturi') ? 2.2 : 1.4}
          />
          <text x="305" y="246" fill={is('venturi') ? '#fca5a5' : '#94a3b8'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            VENTURI UNDERFLOOR TUNNELS &amp; DIFFUSER
          </text>
        </g>

        {/* Wheels */}
        <g>
          <circle cx="196" cy="194" r="32" fill="#0b0f18" stroke="rgba(148,163,184,0.55)" strokeWidth="2.2" />
          <circle cx="196" cy="194" r="17" fill="#131b2c" stroke="rgba(0,210,190,0.45)" strokeWidth="1.4" />
          <circle cx="534" cy="192" r="34" fill="#0b0f18" stroke="rgba(148,163,184,0.55)" strokeWidth="2.2" />
          <circle cx="534" cy="192" r="18" fill="#131b2c" stroke="rgba(0,210,190,0.45)" strokeWidth="1.4" />
        </g>

        {/* Rear Wing + Movable DRS Flap */}
        <g onClick={() => onSelectRegion?.('rear-wing')} style={{ cursor: 'pointer' }}>
          {/* Endplate & mainplane */}
          <path
            d="M 594 94 L 648 92 L 642 152 L 604 152 Z"
            fill={regionFill('rear-wing', drsOpen ? 'cyan' : 'red')}
            stroke={regionStroke('rear-wing', drsOpen ? 'cyan' : 'red')}
            strokeWidth={is('rear-wing') ? 2.2 : 1.4}
          />
          {/* Movable Upper DRS Flap */}
          <g
            className="apx-drs-flap"
            style={{
              transformOrigin: '642px 98px',
              transform: drsOpen ? 'rotate(34deg)' : 'rotate(0deg)'
            }}
          >
            <path
              d="M 612 114 L 646 95 L 650 102 L 616 121 Z"
              fill={drsOpen ? CYAN : RED}
            />
          </g>
          <text x="585" y="82" fill={drsOpen ? CYAN : RED} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            REAR WING ({drsOpen ? 'DRS OPEN' : 'DRS CLOSED'})
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Simplified Venturi Floor & Ground-Effect Educational Diagram
 */
export function VenturiGroundEffectDiagram({ activeStepId, onSelectStep }) {
  const is = (id) => activeStepId === id;

  return (
    <div className="apx-stack-sm">
      <div className="apx-tech-diagram-wrap">
        <svg viewBox="0 0 640 190" className="apx-tech-svg" role="img" aria-label="Simplified Venturi tunnel ground effect illustration">
          <rect width="640" height="190" rx="10" fill="rgba(7, 9, 15, 0.78)" />
          <text x="16" y="20" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            CONCEPTUAL VENTURI CROSS-SECTION (EDUCATIONAL DIAGRAM • NOT PORPOISING PREDICTION)
          </text>

          {/* Asphalt road surface */}
          <line x1="20" y1="156" x2="620" y2="156" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />

          {/* Upper floor shell forming converging-diverging Venturi profile */}
          <path
            d="M 90 74 L 548 56 L 548 76 L 420 108 L 285 130 L 145 104 L 90 96 Z"
            fill="rgba(30, 41, 59, 0.85)"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1.4"
          />

          {/* Flow streamlines squeezing through throat */}
          <path d="M 32 126 Q 160 130 285 142 Q 420 134 590 96" fill="none" stroke={CYAN} strokeWidth="2.2" strokeDasharray="7 4" className="apx-svg-flow" />
          <path d="M 32 142 Q 170 144 285 149 Q 425 146 602 124" fill="none" stroke={RED} strokeWidth="2" strokeDasharray="6 4" className="apx-svg-flow" />

          {/* Clickable Stage Hotspots */}
          <g onClick={() => onSelectStep?.('intake')} style={{ cursor: 'pointer' }}>
            <circle cx="115" cy="128" r="16" fill={is('intake') ? 'rgba(0,210,190,0.25)' : 'rgba(15,23,42,0.85)'} stroke={is('intake') ? CYAN : '#64748b'} strokeWidth="1.6" />
            <text x="111" y="132" fill="#fff" fontSize="11" fontWeight="700">1</text>
            <text x="58" y="64" fill={is('intake') ? CYAN : '#94a3b8'} fontSize="9.5" fontFamily="monospace">INLET</text>
          </g>

          <g onClick={() => onSelectStep?.('throat')} style={{ cursor: 'pointer' }}>
            <circle cx="285" cy="112" r="16" fill={is('throat') ? 'rgba(225,6,0,0.28)' : 'rgba(15,23,42,0.85)'} stroke={is('throat') ? RED : '#64748b'} strokeWidth="1.6" />
            <text x="281" y="116" fill="#fff" fontSize="11" fontWeight="700">2</text>
            <text x="235" y="48" fill={is('throat') ? '#fca5a5' : '#94a3b8'} fontSize="9.5" fontFamily="monospace">LOW PRESSURE THROAT</text>
            {/* Suction pull arrows */}
            <line x1="255" y1="78" x2="255" y2="104" stroke={RED} strokeWidth="2" />
            <polygon points="255,108 251,100 259,100" fill={RED} />
          </g>

          <g onClick={() => onSelectStep?.('diffuser')} style={{ cursor: 'pointer' }}>
            <circle cx="485" cy="108" r="16" fill={is('diffuser') ? 'rgba(0,210,190,0.25)' : 'rgba(15,23,42,0.85)'} stroke={is('diffuser') ? CYAN : '#64748b'} strokeWidth="1.6" />
            <text x="481" y="112" fill="#fff" fontSize="11" fontWeight="700">3</text>
            <text x="448" y="46" fill={is('diffuser') ? CYAN : '#94a3b8'} fontSize="9.5" fontFamily="monospace">DIFFUSER EXIT</text>
          </g>

          <g onClick={() => onSelectStep?.('porpoising')} style={{ cursor: 'pointer' }}>
            <rect x="342" y="162" width="268" height="22" rx="4" fill={is('porpoising') ? 'rgba(245,158,11,0.2)' : 'rgba(15,23,42,0.85)'} stroke={is('porpoising') ? '#f59e0b' : 'rgba(148,163,184,0.35)'} />
            <text x="352" y="177" fill={is('porpoising') ? '#fbbf24' : '#94a3b8'} fontSize="9" fontFamily="monospace">
              4. UNSTABLE RIDE HEIGHT / PORPOISING
            </text>
          </g>
        </svg>
      </div>

      <div className="apx-grid apx-grid--4">
        {GROUND_EFFECT_STEPS.map((step) => {
          const active = activeStepId === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep?.(step.id)}
              className={`apx-tech-sub-btn ${active ? 'is-active' : ''}`.trim()}
            >
              <span className="font-racing" style={{ fontSize: '0.73rem', color: active ? CYAN : '#fff' }}>
                {step.title}
              </span>
              <span className="apx-muted" style={{ fontSize: '0.71rem', lineHeight: 1.4 }}>
                {step.summary}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
