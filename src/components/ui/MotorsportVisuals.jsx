import React from 'react';

/**
 * Clean top-down Formula 1 car SVG emblem dynamically tinted to match a car's livery colors.
 */
export function F1CarEmblem({
  bodyColor = '#10223d',
  wingColor = '#ea1d2d',
  accentColor = '#00d2be',
  width = 112
}) {
  const height = Math.round(width * 0.44);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Floor shadow */}
      <ellipse cx="110" cy="48" rx="92" ry="30" fill="#000" fillOpacity="0.35" />
      {/* Rear wing */}
      <rect x="14" y="21" width="16" height="54" rx="3" fill={wingColor} stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      {/* Rear tyres */}
      <rect x="34" y="10" width="28" height="15" rx="4" fill="#151923" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      <rect x="34" y="71" width="28" height="15" rx="4" fill="#151923" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      {/* Sidepods & floor */}
      <path d="M52 24 L132 27 L142 36 L142 60 L132 69 L52 72 Z" fill={bodyColor} stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      {/* Engine cover & nose cone */}
      <path d="M36 42 L134 38 L194 44 L194 52 L134 58 L36 54 Z" fill={bodyColor} stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />
      {/* Sidepod pinstripe */}
      <path d="M68 31 L126 33" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      <path d="M68 65 L126 63" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      {/* Cockpit & Halo */}
      <ellipse cx="112" cy="48" rx="14" ry="7" fill="#07090f" stroke={accentColor} strokeWidth="1.8" />
      <line x1="112" y1="48" x2="128" y2="48" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      {/* Front tyres */}
      <rect x="146" y="13" width="26" height="13" rx="4" fill="#151923" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      <rect x="146" y="70" width="26" height="13" rx="4" fill="#151923" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      {/* Front wing */}
      <path d="M186 15 L204 20 L204 76 L186 81 L182 48 Z" fill={wingColor} stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Clean typographic driver racing-number emblem replacing fallback emojis.
 */
export function DriverNumberCrest({
  number = 1,
  teamShort = 'APX',
  gradient = 'linear-gradient(135deg, #1f2937, #111827)',
  size = 'sm'
}) {
  const cls = size === 'lg' ? 'apx-driver-avatar-lg' : 'apx-driver-avatar-sm';
  return (
    <div
      className={cls}
      style={{
        background: gradient,
        border: '1px solid rgba(255, 255, 255, 0.16)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)'
      }}
    >
      <span
        className="font-racing"
        style={{
          fontSize: size === 'lg' ? '1.35rem' : '0.95rem',
          fontWeight: 900,
          color: '#fff',
          textShadow: '0 2px 8px rgba(0,0,0,0.6)'
        }}
      >
        #{number}
      </span>
      <span
        className="font-telemetry"
        style={{
          fontSize: size === 'lg' ? '0.58rem' : '0.5rem',
          color: 'rgba(255,255,255,0.8)',
          marginTop: 2,
          letterSpacing: '0.08em'
        }}
      >
        {teamShort}
      </span>
    </div>
  );
}
