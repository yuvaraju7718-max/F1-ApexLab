import React from 'react';

const CYAN = '#00d2be';
const RED = '#e10600';
const AMBER = '#f59e0b';
const SLATE_FILL = 'rgba(15, 23, 42, 0.86)';
const SLATE_STROKE = 'rgba(148, 163, 184, 0.32)';

function nodeFill(isActive, tone = 'cyan') {
  if (!isActive) return SLATE_FILL;
  return tone === 'red' ? 'rgba(225, 6, 0, 0.22)' : 'rgba(0, 210, 190, 0.22)';
}

function nodeStroke(isActive, tone = 'cyan') {
  if (!isActive) return SLATE_STROKE;
  return tone === 'red' ? RED : CYAN;
}

/**
 * 1. Interactive Hybrid Power Unit Diagram (W14 / 2023-Era Regulations)
 */
export function PowerUnitDiagram({ activeId, onSelect }) {
  const is = (id) => activeId === id;

  return (
    <div className="apx-tech-diagram-wrap">
      <svg viewBox="0 0 640 240" className="apx-tech-svg" role="img" aria-label="Interactive F1 Turbo Hybrid Power Unit diagram">
        <defs>
          <pattern id="apxTechGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="240" rx="10" fill="rgba(7, 9, 15, 0.72)" />
        <rect width="640" height="240" rx="10" fill="url(#apxTechGrid)" />

        {/* Energy & Mechanical Pathways */}
        {/* Mechanical shaft: ICE <-> MGU-K <-> Gearbox */}
        <line x1="255" y1="88" x2="365" y2="88" stroke={CYAN} strokeWidth="3" strokeDasharray="6 4" className="apx-svg-flow" />
        {/* Exhaust / Shaft: ICE -> Turbo <-> MGU-H */}
        <path d="M 255 62 L 420 62 L 420 82" fill="none" stroke={RED} strokeWidth="2.4" strokeDasharray="5 4" />
        <line x1="485" y1="98" x2="485" y2="146" stroke={AMBER} strokeWidth="2.2" strokeDasharray="4 4" />
        {/* HV Electrical buses -> Energy Store */}
        <path d="M 200 184 L 275 184" fill="none" stroke={CYAN} strokeWidth="2.6" />
        <path d="M 435 184 L 365 184" fill="none" stroke={AMBER} strokeWidth="2.6" />
        <path d="M 320 120 L 320 156" fill="none" stroke={CYAN} strokeWidth="2.2" strokeDasharray="4 3" />

        {/* Legend labels */}
        <text x="20" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          CLICK ANY SUBSYSTEM TO INSPECT ENERGY &amp; DRIVE FLOW
        </text>
        <text x="455" y="24" fill={CYAN} fontSize="9.5" fontFamily="monospace">
          ■ HV ELECTRIC   <tspan fill={RED}>■ EXHAUST HEAT</tspan>
        </text>

        {/* 1.6L V6 ICE */}
        <g
          className="apx-svg-node"
          onClick={() => onSelect('ice')}
          style={{ cursor: 'pointer' }}
        >
          <rect
            x="40" y="46" width="215" height="74" rx="8"
            fill={nodeFill(is('ice'), 'red')}
            stroke={nodeStroke(is('ice'), 'red')}
            strokeWidth={is('ice') ? 2.4 : 1.3}
          />
          <text x="56" y="72" fill="#fff" fontSize="13" fontWeight="700">1.6L V6 TURBO ICE</text>
          <text x="56" y="90" fill="#94a3b8" fontSize="10" fontFamily="monospace">15,000 RPM CAP • 100 KG/H FUEL</text>
          <text x="56" y="106" fill={RED} fontSize="9.5" fontFamily="monospace">90° INTERNAL COMBUSTION</text>
        </g>

        {/* MGU-K */}
        <g className="apx-svg-node" onClick={() => onSelect('mgu-k')} style={{ cursor: 'pointer' }}>
          <rect
            x="40" y="148" width="160" height="68" rx="8"
            fill={nodeFill(is('mgu-k'))}
            stroke={nodeStroke(is('mgu-k'))}
            strokeWidth={is('mgu-k') ? 2.4 : 1.3}
          />
          <text x="54" y="172" fill="#fff" fontSize="12.5" fontWeight="700">MGU-K</text>
          <text x="54" y="189" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">120 KW KINETIC ASSIST</text>
          <text x="54" y="203" fill={CYAN} fontSize="9" fontFamily="monospace">2 MJ HARVEST / 4 MJ DEPLOY</text>
        </g>

        {/* Energy Store */}
        <g className="apx-svg-node" onClick={() => onSelect('es')} style={{ cursor: 'pointer' }}>
          <rect
            x="235" y="148" width="170" height="68" rx="8"
            fill={nodeFill(is('es'))}
            stroke={nodeStroke(is('es'))}
            strokeWidth={is('es') ? 2.4 : 1.3}
          />
          <text x="250" y="172" fill="#fff" fontSize="12.5" fontWeight="700">ENERGY STORE (ES)</text>
          <text x="250" y="189" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">LI-ION HV BATTERY PACK</text>
          <text x="250" y="203" fill={CYAN} fontSize="9" fontFamily="monospace">20 – 25 KG REGULATED</text>
        </g>

        {/* Turbocharger */}
        <g className="apx-svg-node" onClick={() => onSelect('turbo')} style={{ cursor: 'pointer' }}>
          <rect
            x="365" y="46" width="235" height="68" rx="8"
            fill={nodeFill(is('turbo'), 'red')}
            stroke={nodeStroke(is('turbo'), 'red')}
            strokeWidth={is('turbo') ? 2.4 : 1.3}
          />
          <text x="382" y="71" fill="#fff" fontSize="12.5" fontWeight="700">TURBOCHARGER</text>
          <text x="382" y="88" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">COMPRESSOR + EXHAUST TURBINE</text>
          <text x="382" y="102" fill={RED} fontSize="9" fontFamily="monospace">EXHAUST PRESSURE RECOVERY</text>
        </g>

        {/* MGU-H */}
        <g className="apx-svg-node" onClick={() => onSelect('mgu-h')} style={{ cursor: 'pointer' }}>
          <rect
            x="435" y="148" width="165" height="68" rx="8"
            fill={nodeFill(is('mgu-h'))}
            stroke={nodeStroke(is('mgu-h'))}
            strokeWidth={is('mgu-h') ? 2.4 : 1.3}
          />
          <text x="450" y="172" fill="#fff" fontSize="12.5" fontWeight="700">MGU-H (W14 ERA)</text>
          <text x="450" y="189" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">TURBO SHAFT GENERATOR</text>
          <text x="450" y="203" fill={AMBER} fontSize="9" fontFamily="monospace">ANTI-LAG + HEAT HARVEST</text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 2. Interactive Side-Profile Aerodynamics & Ground-Effect Airflow Diagram
 */
export function AeroFlowDiagram({ activeId, onSelect }) {
  const is = (id) => activeId === id;

  return (
    <div className="apx-tech-diagram-wrap">
      <svg viewBox="0 0 640 240" className="apx-tech-svg" role="img" aria-label="Interactive F1 Aerodynamics and Ground Effect diagram">
        <rect width="640" height="240" rx="10" fill="rgba(7, 9, 15, 0.72)" />

        {/* Asphalt ground plane */}
        <line x1="20" y1="194" x2="620" y2="194" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
        <text x="24" y="214" fill="#64748b" fontSize="9.5" fontFamily="monospace">
          AIRFLOW DIRECTION: LEFT TO RIGHT ➔   |   LOW-PRESSURE VENTURI UNDERFLOOR SUCTION ZONE
        </text>

        {/* Laminar Upper Streamlines */}
        <path d="M 18 112 Q 110 92 215 104 T 420 90 T 618 76" fill="none" stroke={CYAN} strokeWidth="1.6" strokeDasharray="6 4" opacity="0.7" />
        <path d="M 18 134 Q 130 118 265 118 T 495 104 T 618 96" fill="none" stroke={CYAN} strokeWidth="1.6" strokeDasharray="6 4" opacity="0.55" />
        {/* Underfloor Venturi Suction Flow */}
        <path d="M 28 176 L 195 186 L 395 186 L 548 164 L 618 148" fill="none" stroke={RED} strokeWidth="2.4" strokeDasharray="5 3" />

        {/* Car Side Silhouette */}
        <path
          d="M 110 174 L 185 154 L 285 138 L 365 112 L 485 128 L 535 162 L 505 178 L 155 182 Z"
          fill="rgba(30, 41, 59, 0.78)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.4"
        />

        {/* Wheels silhouette */}
        <circle cx="176" cy="166" r="26" fill="#0b0f18" stroke="rgba(148,163,184,0.45)" strokeWidth="2" />
        <circle cx="176" cy="166" r="14" fill="none" stroke="rgba(148,163,184,0.3)" strokeWidth="1.5" />
        <circle cx="468" cy="164" r="28" fill="#0b0f18" stroke="rgba(148,163,184,0.45)" strokeWidth="2" />
        <circle cx="468" cy="164" r="15" fill="none" stroke="rgba(148,163,184,0.3)" strokeWidth="1.5" />

        {/* Clickable Front Wing */}
        <g onClick={() => onSelect('front-wing')} style={{ cursor: 'pointer' }}>
          <path
            d="M 64 176 L 132 162 L 136 182 L 60 184 Z"
            fill={nodeFill(is('front-wing'))}
            stroke={nodeStroke(is('front-wing'))}
            strokeWidth={is('front-wing') ? 2.4 : 1.5}
          />
          <text x="48" y="148" fill={is('front-wing') ? CYAN : '#cbd5e1'} fontSize="10.5" fontWeight="700" fontFamily="monospace">
            FRONT WING
          </text>
        </g>

        {/* Clickable Sidepods */}
        <g onClick={() => onSelect('sidepods')} style={{ cursor: 'pointer' }}>
          <path
            d="M 248 144 L 385 138 L 420 166 L 240 170 Z"
            fill={nodeFill(is('sidepods'))}
            stroke={nodeStroke(is('sidepods'))}
            strokeWidth={is('sidepods') ? 2.4 : 1.5}
          />
          <text x="278" y="130" fill={is('sidepods') ? CYAN : '#cbd5e1'} fontSize="10.5" fontWeight="700" fontFamily="monospace">
            SIDEPOD DOWNWASH
          </text>
        </g>

        {/* Clickable Venturi Underfloor */}
        <g onClick={() => onSelect('venturi-floor')} style={{ cursor: 'pointer' }}>
          <rect
            x="212" y="174" width="218" height="16" rx="4"
            fill={nodeFill(is('venturi-floor'), 'red')}
            stroke={nodeStroke(is('venturi-floor'), 'red')}
            strokeWidth={is('venturi-floor') ? 2.2 : 1.3}
          />
          <text x="234" y="185" fill={is('venturi-floor') ? '#fff' : '#fca5a5'} fontSize="9.5" fontWeight="700" fontFamily="monospace">
            VENTURI FLOOR TUNNELS
          </text>
        </g>

        {/* Clickable Rear Wing */}
        <g onClick={() => onSelect('rear-wing')} style={{ cursor: 'pointer' }}>
          <path
            d="M 508 82 L 560 80 L 552 132 L 516 132 Z"
            fill={nodeFill(is('rear-wing'))}
            stroke={nodeStroke(is('rear-wing'))}
            strokeWidth={is('rear-wing') ? 2.4 : 1.5}
          />
          <text x="488" y="70" fill={is('rear-wing') ? CYAN : '#cbd5e1'} fontSize="10.5" fontWeight="700" fontFamily="monospace">
            REAR WING
          </text>
        </g>

        {/* Clickable DRS Flap */}
        <g onClick={() => onSelect('drs')} style={{ cursor: 'pointer' }}>
          <rect
            x="528" y="88" width="44" height="14" rx="3"
            fill={nodeFill(is('drs'), 'red')}
            stroke={nodeStroke(is('drs'), 'red')}
            strokeWidth={is('drs') ? 2.2 : 1.4}
          />
          <text x="530" y="122" fill={is('drs') ? RED : '#fca5a5'} fontSize="10" fontWeight="700" fontFamily="monospace">
            DRS FLAP
          </text>
        </g>

        {/* Clickable Aero Balance center callout */}
        <g onClick={() => onSelect('aero-balance')} style={{ cursor: 'pointer' }}>
          <circle
            cx="326" cy="96" r="14"
            fill={nodeFill(is('aero-balance'))}
            stroke={nodeStroke(is('aero-balance'))}
            strokeWidth={is('aero-balance') ? 2.4 : 1.4}
          />
          <text x="315" y="100" fill="#fff" fontSize="9.5" fontWeight="700" fontFamily="monospace">CoP</text>
          <text x="346" y="99" fill={is('aero-balance') ? CYAN : '#94a3b8'} fontSize="9.5" fontFamily="monospace">
            AERO BALANCE
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 3. Interactive 18-Inch Tyre Compound Graphic
 */
export function TyreCompoundDiagram({ compound }) {
  const accent = compound?.color || '#e10600';
  const isInter = compound?.id === 'intermediate';
  const isWet = compound?.id === 'wet';

  return (
    <div className="apx-tech-diagram-wrap">
      <svg viewBox="0 0 640 210" className="apx-tech-svg" role="img" aria-label={`${compound?.name || 'Pirelli F1'} 18-inch tyre diagram`}>
        <rect width="640" height="210" rx="10" fill="rgba(7, 9, 15, 0.72)" />

        {/* Wheel Sidewall Illustration */}
        <circle cx="135" cy="105" r="76" fill="#11141c" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
        <circle cx="135" cy="105" r="61" fill="none" stroke={accent} strokeWidth="6" />
        <circle cx="135" cy="105" r="44" fill="#090d16" stroke="rgba(148,163,184,0.38)" strokeWidth="2" />
        <circle cx="135" cy="105" r="10" fill="#1e293b" stroke={accent} strokeWidth="2" />
        <text x="97" y="56" fill={accent} fontSize="8.5" fontWeight="700" fontFamily="monospace">P ZERO • 18&quot;</text>

        {/* Contact Patch & Tread Pattern Graphic */}
        <rect x="260" y="34" width="128" height="142" rx="10" fill="#151923" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <text x="275" y="25" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">TREAD ARCHITECTURE</text>

        {isInter && (
          <g stroke={accent} strokeWidth="2.5" opacity="0.85">
            <path d="M 272 56 L 316 74 L 316 154" fill="none" />
            <path d="M 376 56 L 332 74 L 332 154" fill="none" />
            <path d="M 272 104 L 316 122" fill="none" />
            <path d="M 376 104 L 332 122" fill="none" />
          </g>
        )}
        {isWet && (
          <g stroke={accent} strokeWidth="3.2" opacity="0.9">
            <line x1="306" y1="42" x2="306" y2="168" />
            <line x1="342" y1="42" x2="342" y2="168" />
            <path d="M 270 62 L 306 82 M 378 62 L 342 82" fill="none" />
            <path d="M 270 98 L 306 118 M 378 98 L 342 118" fill="none" />
            <path d="M 270 134 L 306 154 M 378 134 L 342 154" fill="none" />
          </g>
        )}
        {!isInter && !isWet && (
          <g>
            <line x1="274" y1="46" x2="374" y2="46" stroke={accent} strokeWidth="2" opacity="0.45" />
            <line x1="274" y1="164" x2="374" y2="164" stroke={accent} strokeWidth="2" opacity="0.45" />
            <text x="285" y="110" fill={accent} fontSize="11" fontWeight="700" fontFamily="monospace">DRY SLICK</text>
          </g>
        )}

        {/* Right Telemetry Summary Box */}
        <rect x="415" y="34" width="202" height="142" rx="8" fill="rgba(14, 20, 34, 0.72)" stroke={accent} strokeOpacity="0.45" />
        <text x="432" y="58" fill={accent} fontSize="12" fontWeight="700" fontFamily="monospace">
          {compound?.badgeText} SPEC
        </text>
        <text x="432" y="84" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">SURFACE</text>
        <text x="432" y="99" fill="#fff" fontSize="11" fontWeight="600">{compound?.surface}</text>

        <text x="432" y="124" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">WARM-UP PROFILE</text>
        <text x="432" y="139" fill="#fff" fontSize="11" fontWeight="600">{compound?.warmUp}</text>

        <text x="432" y="160" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">WEAR CHARACTERISTIC</text>
        <text x="432" y="172" fill="#e2e8f0" fontSize="10.5">{compound?.degradation}</text>
      </svg>
    </div>
  );
}

/**
 * 4. Dimensions & Regulatory Envelope CAD Blueprint
 */
export function DimensionsBlueprintDiagram() {
  return (
    <div className="apx-tech-diagram-wrap">
      <svg viewBox="0 0 640 220" className="apx-tech-svg" role="img" aria-label="F1 Car Dimensions and Regulatory Envelope CAD diagram">
        <rect width="640" height="220" rx="10" fill="rgba(7, 9, 15, 0.72)" />

        {/* Car top-down CAD outline */}
        <g transform="translate(80, 26)">
          {/* Rear wing */}
          <rect x="30" y="34" width="24" height="84" rx="3" fill="rgba(0,210,190,0.12)" stroke={CYAN} strokeWidth="1.4" />
          {/* Rear wheels */}
          <rect x="78" y="14" width="52" height="24" rx="4" fill="#111827" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="78" y="114" width="52" height="24" rx="4" fill="#111827" stroke="#94a3b8" strokeWidth="1.4" />
          {/* Bodywork + Sidepods */}
          <path d="M 74 58 L 210 42 L 262 60 L 385 68 L 430 76 L 385 84 L 262 92 L 210 110 L 74 94 Z" fill="rgba(30,41,59,0.75)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" />
          {/* Front wheels */}
          <rect x="320" y="18" width="46" height="20" rx="4" fill="#111827" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="320" y="114" width="46" height="20" rx="4" fill="#111827" stroke="#94a3b8" strokeWidth="1.4" />
          {/* Front wing */}
          <path d="M 412 22 L 454 34 L 454 118 L 412 130 L 402 76 Z" fill="rgba(225,6,0,0.14)" stroke={RED} strokeWidth="1.4" />

          {/* Dimension Line: Wheelbase <= 3,600 mm */}
          <line x1="104" y1="158" x2="343" y2="158" stroke={CYAN} strokeWidth="1.5" />
          <line x1="104" y1="142" x2="104" y2="164" stroke={CYAN} strokeWidth="1.2" />
          <line x1="343" y1="142" x2="343" y2="164" stroke={CYAN} strokeWidth="1.2" />
          <text x="155" y="176" fill={CYAN} fontSize="10.5" fontWeight="700" fontFamily="monospace">
            WHEELBASE CAP: MAX 3,600 MM
          </text>

          {/* Dimension Line: Width 2,000 mm */}
          <line x1="485" y1="14" x2="485" y2="138" stroke={RED} strokeWidth="1.5" />
          <line x1="472" y1="14" x2="492" y2="14" stroke={RED} strokeWidth="1.2" />
          <line x1="472" y1="138" x2="492" y2="138" stroke={RED} strokeWidth="1.2" />
          <text x="498" y="64" fill={RED} fontSize="10.5" fontWeight="700" fontFamily="monospace">WIDTH CAP</text>
          <text x="498" y="80" fill="#fff" fontSize="11" fontWeight="700" fontFamily="monospace">2,000 MM</text>
          <text x="498" y="106" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">MIN WEIGHT: 798 KG</text>
          <text x="498" y="120" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">RIMS: 18&quot; (457 MM)</text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 5. Interactive Brakes & 8-Speed Transmission Diagram
 */
export function DrivetrainBrakingDiagram({ activeId, onSelect }) {
  const is = (id) => activeId === id;

  return (
    <div className="apx-tech-diagram-wrap">
      <svg viewBox="0 0 640 220" className="apx-tech-svg" role="img" aria-label="Interactive F1 Braking and Transmission diagram">
        <rect width="640" height="220" rx="10" fill="rgba(7, 9, 15, 0.72)" />

        <text x="20" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          CLICK FRONT BRAKES, GEARBOX, DIFFERENTIAL, OR REAR BRAKE-BY-WIRE
        </text>

        {/* Spine driveshaft & rear axle */}
        <line x1="150" y1="114" x2="465" y2="114" stroke="rgba(148,163,184,0.45)" strokeWidth="4" />
        <line x1="472" y1="54" x2="472" y2="174" stroke={CYAN} strokeWidth="3.2" />

        {/* Front Hydraulic Carbon Brakes */}
        <g onClick={() => onSelect('front-brakes')} style={{ cursor: 'pointer' }}>
          <rect
            x="45" y="48" width="160" height="132" rx="8"
            fill={nodeFill(is('front-brakes'), 'red')}
            stroke={nodeStroke(is('front-brakes'), 'red')}
            strokeWidth={is('front-brakes') ? 2.4 : 1.4}
          />
          <circle cx="88" cy="76" r="14" fill="none" stroke={RED} strokeWidth="3" />
          <circle cx="88" cy="152" r="14" fill="none" stroke={RED} strokeWidth="3" />
          <text x="112" y="80" fill="#fff" fontSize="11.5" fontWeight="700">FRONT AXLE</text>
          <text x="112" y="96" fill="#fca5a5" fontSize="9.5" fontFamily="monospace">CARBON-CARBON</text>
          <text x="64" y="124" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">PURE HYDRAULIC • 328 MM Ø</text>
        </g>

        {/* 8-Speed Seamless Gearbox */}
        <g onClick={() => onSelect('gearbox')} style={{ cursor: 'pointer' }}>
          <rect
            x="232" y="72" width="168" height="84" rx="8"
            fill={nodeFill(is('gearbox'))}
            stroke={nodeStroke(is('gearbox'))}
            strokeWidth={is('gearbox') ? 2.4 : 1.4}
          />
          <text x="248" y="100" fill="#fff" fontSize="12" fontWeight="700">8-SPEED GEARBOX</text>
          <text x="248" y="118" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">+ 1 REVERSE GEAR</text>
          <text x="248" y="136" fill={CYAN} fontSize="9" fontFamily="monospace">SEAMLESS CARBON CASING</text>
        </g>

        {/* Electronic Differential */}
        <g onClick={() => onSelect('differential')} style={{ cursor: 'pointer' }}>
          <rect
            x="426" y="78" width="92" height="72" rx="8"
            fill={nodeFill(is('differential'))}
            stroke={nodeStroke(is('differential'))}
            strokeWidth={is('differential') ? 2.4 : 1.4}
          />
          <text x="442" y="108" fill="#fff" fontSize="11.5" fontWeight="700">E-DIFF</text>
          <text x="438" y="125" fill="#94a3b8" fontSize="9" fontFamily="monospace">TORQUE SPLIT</text>
        </g>

        {/* Rear Brake-by-Wire + MGU-K Regen */}
        <g onClick={() => onSelect('bbw-rear')} style={{ cursor: 'pointer' }}>
          <rect
            x="534" y="48" width="84" height="132" rx="8"
            fill={nodeFill(is('bbw-rear'), 'red')}
            stroke={nodeStroke(is('bbw-rear'), 'red')}
            strokeWidth={is('bbw-rear') ? 2.4 : 1.4}
          />
          <text x="546" y="78" fill="#fff" fontSize="11" fontWeight="700">REAR BBW</text>
          <text x="546" y="96" fill={CYAN} fontSize="9" fontFamily="monospace">+ MGU-K</text>
          <text x="546" y="112" fill={CYAN} fontSize="9" fontFamily="monospace">REGEN</text>
          <text x="546" y="138" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">ELECTRONIC</text>
          <text x="546" y="150" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">BIAS BLEND</text>
        </g>
      </svg>
    </div>
  );
}
