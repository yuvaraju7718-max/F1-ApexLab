import React from 'react';

/**
 * Compact technical blueprint illustration highlighting the currently selected F1 component.
 */
export function ComponentDiagram({ componentId }) {
  const active = '#00d2be';
  const dim = 'rgba(148, 163, 184, 0.25)';
  const strokeDim = 'rgba(255, 255, 255, 0.2)';
  const red = '#e10600';

  const is = (id) => componentId === id;
  const anyWheel = is('wheelFL') || is('wheelFR') || is('wheelRL') || is('wheelRR');

  return (
    <div className="apx-diagram-box">
      <svg viewBox="0 0 280 112" width="100%" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        {/* Technical grid lines */}
        <line x1="12" y1="56" x2="268" y2="56" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
        <line x1="140" y1="8" x2="140" y2="104" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />

        {/* Rear Wing */}
        <rect
          x="22" y="24" width="18" height="64" rx="3"
          fill={is('rearWing') ? 'rgba(0,210,190,0.28)' : dim}
          stroke={is('rearWing') ? active : strokeDim}
          strokeWidth={is('rearWing') ? 2.2 : 1.1}
        />

        {/* Rear Left Wheel (Top-left on top-down schematic) */}
        <rect
          x="46" y="12" width="32" height="17" rx="4"
          fill={is('wheelRL') ? 'rgba(0,210,190,0.32)' : dim}
          stroke={is('wheelRL') ? active : strokeDim}
          strokeWidth={is('wheelRL') ? 2.2 : 1.1}
        />
        {/* Rear Right Wheel */}
        <rect
          x="46" y="83" width="32" height="17" rx="4"
          fill={is('wheelRR') ? 'rgba(0,210,190,0.32)' : dim}
          stroke={is('wheelRR') ? active : strokeDim}
          strokeWidth={is('wheelRR') ? 2.2 : 1.1}
        />

        {/* Sidepods */}
        <path
          d="M72 28 L160 32 L172 42 L172 70 L160 80 L72 84 Z"
          fill={is('sidepods') ? 'rgba(0,210,190,0.25)' : dim}
          stroke={is('sidepods') ? active : strokeDim}
          strokeWidth={is('sidepods') ? 2 : 1.1}
        />

        {/* Nose and Chassis */}
        <path
          d="M96 47 L168 43 L236 51 L236 61 L168 69 L96 65 Z"
          fill={is('noseChassis') ? 'rgba(0,210,190,0.28)' : 'rgba(15,23,42,0.75)'}
          stroke={is('noseChassis') ? active : strokeDim}
          strokeWidth={is('noseChassis') ? 2.2 : 1.1}
        />

        {/* Engine Cover */}
        <path
          d="M44 48 L124 44 L124 68 L44 64 Z"
          fill={is('engineCover') ? 'rgba(0,210,190,0.3)' : 'rgba(30,41,59,0.75)'}
          stroke={is('engineCover') ? active : strokeDim}
          strokeWidth={is('engineCover') ? 2.2 : 1.1}
        />

        {/* Halo */}
        <ellipse
          cx="144" cy="56" rx="16" ry="8"
          fill="#07090f"
          stroke={is('halo') ? active : red}
          strokeWidth={is('halo') ? 2.5 : 1.4}
        />
        <line
          x1="144" y1="56" x2="164" y2="56"
          stroke={is('halo') ? active : red}
          strokeWidth={is('halo') ? 2.5 : 1.4}
          strokeLinecap="round"
        />

        {/* Front Left Wheel */}
        <rect
          x="182" y="15" width="30" height="15" rx="4"
          fill={is('wheelFL') ? 'rgba(0,210,190,0.32)' : dim}
          stroke={is('wheelFL') ? active : strokeDim}
          strokeWidth={is('wheelFL') ? 2.2 : 1.1}
        />
        {/* Front Right Wheel */}
        <rect
          x="182" y="82" width="30" height="15" rx="4"
          fill={is('wheelFR') ? 'rgba(0,210,190,0.32)' : dim}
          stroke={is('wheelFR') ? active : strokeDim}
          strokeWidth={is('wheelFR') ? 2.2 : 1.1}
        />

        {/* Front Wing */}
        <path
          d="M230 18 L254 24 L254 88 L230 94 L224 56 Z"
          fill={is('frontWing') ? 'rgba(0,210,190,0.3)' : dim}
          stroke={is('frontWing') ? active : strokeDim}
          strokeWidth={is('frontWing') ? 2.2 : 1.1}
        />

        {anyWheel && (
          <text x="14" y="104" fill={active} fontSize="8" fontFamily="monospace" fontWeight="700">
            18-INCH WHEEL ASSEMBLY ACTIVE
          </text>
        )}
      </svg>
    </div>
  );
}
