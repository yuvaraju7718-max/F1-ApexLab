import React from 'react';

const AMBER = '#f59e0b'; // Mechanical power
const CYAN = '#00d2be'; // Electrical deployment power
const EMERALD = '#34d399'; // Recovered energy
const PURPLE = '#a78bfa'; // Battery Energy Store
const DIM_STROKE = 'rgba(148, 163, 184, 0.24)';
const DIM_FILL = 'rgba(15, 23, 42, 0.65)';

/**
 * Computes active status and role color per component & flow line based on Operating Mode & Generation.
 */
function getModeVisualMap(modeId, hasMguH) {
  if (modeId === 'braking') {
    return {
      nodes: {
        ice: { active: false, color: DIM_STROKE },
        turbo: { active: false, color: DIM_STROKE },
        'mgu-h': { active: hasMguH, color: hasMguH ? EMERALD : DIM_STROKE },
        'mgu-k': { active: true, color: EMERALD },
        ce: { active: true, color: EMERALD },
        battery: { active: true, color: PURPLE },
        axle: { active: true, color: EMERALD }
      },
      paths: {
        turboAir: DIM_STROKE,
        exhaust: DIM_STROKE,
        mguHBus: hasMguH ? EMERALD : DIM_STROKE,
        iceToAxle: DIM_STROKE,
        mguKToAxle: EMERALD, // Kinetic regen from axle into MGU-K
        ceToMguK: EMERALD, // Harvested electricity MGU-K -> CE
        batteryToCe: EMERALD // Charge into ES
      }
    };
  }

  if (modeId === 'cruise') {
    return {
      nodes: {
        ice: { active: true, color: AMBER },
        turbo: { active: true, color: AMBER },
        'mgu-h': { active: false, color: DIM_STROKE },
        'mgu-k': { active: false, color: DIM_STROKE },
        ce: { active: false, color: DIM_STROKE },
        battery: { active: true, color: PURPLE },
        axle: { active: true, color: AMBER }
      },
      paths: {
        turboAir: AMBER,
        exhaust: AMBER,
        mguHBus: DIM_STROKE,
        iceToAxle: AMBER,
        mguKToAxle: DIM_STROKE,
        ceToMguK: DIM_STROKE,
        batteryToCe: DIM_STROKE
      }
    };
  }

  if (modeId === 'charge') {
    return {
      nodes: {
        ice: { active: true, color: AMBER },
        turbo: { active: true, color: AMBER },
        'mgu-h': { active: hasMguH, color: EMERALD },
        'mgu-k': { active: true, color: EMERALD },
        ce: { active: true, color: EMERALD },
        battery: { active: true, color: PURPLE },
        axle: { active: true, color: AMBER }
      },
      paths: {
        turboAir: AMBER,
        exhaust: AMBER,
        mguHBus: hasMguH ? EMERALD : DIM_STROKE,
        iceToAxle: AMBER,
        mguKToAxle: EMERALD,
        ceToMguK: EMERALD,
        batteryToCe: EMERALD
      }
    };
  }

  // Default: 'accel' (Acceleration & Electrical Deployment)
  return {
    nodes: {
      ice: { active: true, color: AMBER },
      turbo: { active: true, color: AMBER },
      'mgu-h': { active: hasMguH, color: CYAN },
      'mgu-k': { active: true, color: CYAN },
      ce: { active: true, color: CYAN },
      battery: { active: true, color: PURPLE },
      axle: { active: true, color: AMBER }
    },
    paths: {
      turboAir: AMBER,
      exhaust: AMBER,
      mguHBus: hasMguH ? CYAN : DIM_STROKE,
      iceToAxle: AMBER,
      mguKToAxle: CYAN, // Electric boost to axle
      ceToMguK: CYAN,
      batteryToCe: CYAN
    }
  };
}

/**
 * Interactive Generation-Aware Power Unit Architecture Diagram (SVG).
 * Separates gas/turbo shaft, crankshaft mechanical drive, and HV electrical bus cleanly.
 */
export function PowerUnitDiagram({
  generation,
  operatingModeId = 'accel',
  selectedComponentId = 'ice',
  onSelectComponent
}) {
  const hasMguH = Boolean(generation?.hasMguH);
  const vis = getModeVisualMap(operatingModeId, hasMguH);
  const isSel = (id) => selectedComponentId === id;

  const boxFill = (id) => {
    const state = vis.nodes[id];
    if (isSel(id)) return 'rgba(0, 210, 190, 0.2)';
    if (!state?.active) return DIM_FILL;
    return 'rgba(14, 20, 34, 0.92)';
  };

  const boxStroke = (id) => {
    if (isSel(id)) return '#ffffff';
    return vis.nodes[id]?.color || DIM_STROKE;
  };

  const strokeWidth = (id) => (isSel(id) ? 2.5 : vis.nodes[id]?.active ? 1.8 : 1.1);

  return (
    <div className="apx-stack-sm">
      <div className="apx-tech-diagram-wrap">
        <svg
          viewBox="0 0 700 285"
          className="apx-tech-svg"
          role="img"
          aria-label={`${generation?.name || 'F1 Power Unit'} architecture diagram`}
        >
          <defs>
            <pattern id="apxPuGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            </pattern>
          </defs>

          <rect width="700" height="285" rx="10" fill="rgba(7, 9, 15, 0.85)" />
          <rect width="700" height="285" rx="10" fill="url(#apxPuGrid)" />

          {/* Generation Label & Color Legend */}
          <text x="18" y="22" fill="#e2e8f0" fontSize="9.8" fontWeight="700" fontFamily="monospace">
            {generation?.shortName?.toUpperCase()} • {hasMguH ? 'DUAL MGU (ICE + K + H)' : 'MGU-H REMOVED (350 KW MGU-K)'}
          </text>
          <g transform="translate(390, 22)" fontSize="8.8" fontFamily="monospace">
            <text x="0" y="0" fill={AMBER}>■ MECHANICAL</text>
            <text x="86" y="0" fill={CYAN}>■ ELEC DEPLOY</text>
            <text x="176" y="0" fill={EMERALD}>■ REGEN</text>
            <text x="234" y="0" fill={PURPLE}>■ BATTERY</text>
          </g>

          {/* Gas & Mechanical Flow Connections (Non-Linear 2D Topology) */}
          {/* ICE exhaust -> Turbocharger turbine */}
          <path
            d="M 410 66 L 200 66"
            fill="none"
            stroke={vis.paths.exhaust}
            strokeWidth="2.4"
            strokeDasharray="6 4"
            opacity={vis.paths.exhaust === DIM_STROKE ? 0.35 : 0.9}
          />
          {/* Turbo compressor boosted air -> ICE intake */}
          <path
            d="M 200 94 L 410 94"
            fill="none"
            stroke={vis.paths.turboAir}
            strokeWidth="2.4"
            opacity={vis.paths.turboAir === DIM_STROKE ? 0.35 : 0.9}
          />
          {/* ICE Crankshaft -> Drivetrain Rear Axle */}
          <path
            d="M 555 82 L 615 82 L 615 128"
            fill="none"
            stroke={vis.paths.iceToAxle}
            strokeWidth="3.2"
            opacity={vis.paths.iceToAxle === DIM_STROKE ? 0.35 : 0.95}
          />
          {/* MGU-K mechanical gear mesh <-> Drivetrain / Axle */}
          <path
            d="M 518 206 L 615 206 L 615 174"
            fill="none"
            stroke={vis.paths.mguKToAxle}
            strokeWidth="3"
            strokeDasharray={operatingModeId === 'braking' || operatingModeId === 'charge' ? '6 3' : undefined}
            opacity={vis.paths.mguKToAxle === DIM_STROKE ? 0.35 : 0.95}
          />

          {/* Electrical Bus Connections */}
          {/* Battery ES <-> Control Electronics */}
          <line
            x1="168"
            y1="214"
            x2="232"
            y2="214"
            stroke={vis.paths.batteryToCe}
            strokeWidth="2.8"
            opacity={vis.paths.batteryToCe === DIM_STROKE ? 0.35 : 0.95}
          />
          {/* Control Electronics <-> MGU-K */}
          <line
            x1="364"
            y1="214"
            x2="404"
            y2="214"
            stroke={vis.paths.ceToMguK}
            strokeWidth="2.8"
            opacity={vis.paths.ceToMguK === DIM_STROKE ? 0.35 : 0.95}
          />
          {/* MGU-H <-> Control Electronics (2022–2025 only) */}
          {hasMguH && (
            <path
              d="M 298 118 L 298 178"
              fill="none"
              stroke={vis.paths.mguHBus}
              strokeWidth="2.4"
              strokeDasharray="5 3"
              opacity={vis.paths.mguHBus === DIM_STROKE ? 0.35 : 0.95}
            />
          )}

          {/* COMPONENT 1: TURBOCHARGER */}
          <g onClick={() => onSelectComponent?.('turbo')} style={{ cursor: 'pointer' }}>
            <rect
              x="28" y="46" width="172" height="68" rx="8"
              fill={boxFill('turbo')}
              stroke={boxStroke('turbo')}
              strokeWidth={strokeWidth('turbo')}
            />
            <text x="42" y="70" fill="#fff" fontSize="11.5" fontWeight="700">TURBOCHARGER</text>
            <text x="42" y="87" fill="#94a3b8" fontSize="9" fontFamily="monospace">EXHAUST TURBINE + COMP</text>
            <text x="42" y="102" fill={AMBER} fontSize="8.8" fontFamily="monospace">BOOSTED INTAKE CHARGE</text>
          </g>

          {/* COMPONENT 2: MGU-H (2022-2025) OR EXPLICIT 2026 REMOVAL CALLOUT */}
          {hasMguH ? (
            <g onClick={() => onSelectComponent?.('mgu-h')} style={{ cursor: 'pointer' }}>
              <rect
                x="228" y="46" width="140" height="72" rx="8"
                fill={boxFill('mgu-h')}
                stroke={boxStroke('mgu-h')}
                strokeWidth={strokeWidth('mgu-h')}
              />
              <text x="242" y="70" fill="#fff" fontSize="11.5" fontWeight="700">MGU-H</text>
              <text x="242" y="87" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">TURBO HEAT RECOVERY</text>
              <text x="242" y="102" fill={EMERALD} fontSize="8.5" fontFamily="monospace">2022–2025 GEN ONLY</text>
            </g>
          ) : (
            <g>
              <rect
                x="228" y="48" width="140" height="64" rx="8"
                fill="rgba(7, 9, 15, 0.5)"
                stroke="rgba(148, 163, 184, 0.25)"
                strokeDasharray="4 4"
              />
              <text x="298" y="75" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                MGU-H REMOVED
              </text>
              <text x="298" y="92" textAnchor="middle" fill="#64748b" fontSize="8.2" fontFamily="monospace">
                2026 ARCHITECTURE
              </text>
            </g>
          )}

          {/* COMPONENT 3: 1.6L V6 ICE */}
          <g onClick={() => onSelectComponent?.('ice')} style={{ cursor: 'pointer' }}>
            <rect
              x="410" y="46" width="150" height="70" rx="8"
              fill={boxFill('ice')}
              stroke={boxStroke('ice')}
              strokeWidth={strokeWidth('ice')}
            />
            <text x="424" y="70" fill="#fff" fontSize="11.5" fontWeight="700">1.6L V6 ICE</text>
            <text x="424" y="87" fill="#94a3b8" fontSize="8.8" fontFamily="monospace">INTERNAL COMBUSTION</text>
            <text x="424" y="102" fill={AMBER} fontSize="8.6" fontFamily="monospace">CRANKSHAFT TORQUE</text>
          </g>

          {/* DRIVETRAIN / REAR AXLE NODE */}
          <g>
            <rect
              x="574" y="128" width="102" height="46" rx="8"
              fill={vis.nodes.axle.active ? 'rgba(14, 20, 34, 0.92)' : DIM_FILL}
              stroke={vis.nodes.axle.color}
              strokeWidth="1.6"
            />
            <text x="625" y="149" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">REAR AXLE</text>
            <text x="625" y="164" textAnchor="middle" fill="#94a3b8" fontSize="8.2" fontFamily="monospace">8-SPD GEARBOX</text>
          </g>

          {/* COMPONENT 4: ENERGY STORE (BATTERY) */}
          <g onClick={() => onSelectComponent?.('battery')} style={{ cursor: 'pointer' }}>
            <rect
              x="28" y="178" width="140" height="72" rx="8"
              fill={boxFill('battery')}
              stroke={boxStroke('battery')}
              strokeWidth={strokeWidth('battery')}
            />
            <text x="42" y="202" fill="#fff" fontSize="11.5" fontWeight="700">ENERGY STORE</text>
            <text x="42" y="219" fill="#94a3b8" fontSize="8.8" fontFamily="monospace">HV BATTERY PACK</text>
            <text x="42" y="235" fill={PURPLE} fontSize="8.8" fontFamily="monospace">
              CAP: {generation?.batteryCapacityMj?.toFixed(1)} MJ BUFFER
            </text>
          </g>

          {/* COMPONENT 5: CONTROL ELECTRONICS */}
          <g onClick={() => onSelectComponent?.('ce')} style={{ cursor: 'pointer' }}>
            <rect
              x="232" y="178" width="132" height="72" rx="8"
              fill={boxFill('ce')}
              stroke={boxStroke('ce')}
              strokeWidth={strokeWidth('ce')}
            />
            <text x="246" y="202" fill="#fff" fontSize="11.5" fontWeight="700">CONTROL ELEC</text>
            <text x="246" y="219" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">INVERTER / ECU</text>
            <text x="246" y="235" fill={CYAN} fontSize="8.6" fontFamily="monospace">DC ↔ 3-PHASE AC</text>
          </g>

          {/* COMPONENT 6: MGU-K */}
          <g onClick={() => onSelectComponent?.('mgu-k')} style={{ cursor: 'pointer' }}>
            <rect
              x="404" y="178" width="142" height="72" rx="8"
              fill={boxFill('mgu-k')}
              stroke={boxStroke('mgu-k')}
              strokeWidth={strokeWidth('mgu-k')}
            />
            <text x="418" y="202" fill="#fff" fontSize="11.5" fontWeight="700">MGU-K</text>
            <text x="418" y="219" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">KINETIC MOTOR/GEN</text>
            <text x="418" y="235" fill={CYAN} fontSize="8.8" fontFamily="monospace">
              MAX: {generation?.mguKMaxPowerKw} KW
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
