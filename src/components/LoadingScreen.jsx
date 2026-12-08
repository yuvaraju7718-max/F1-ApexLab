import React from 'react';

export default function LoadingScreen({ message = 'INITIALIZING TELEMETRY STREAMS...' }) {
  return (
    <div className="apx-loading-screen">
      <div className="apx-brand-mark" style={{ width: 56, height: 56, fontSize: '1.1rem' }}>
        APX
      </div>
      <div className="font-racing" style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '0.1em' }}>
        APEXLAB
      </div>
      <div className="apx-kicker">Formula 1 Virtual Paddock</div>
      <div className="apx-progress" style={{ maxWidth: 280 }}>
        <div
          className="apx-progress__fill"
          style={{
            width: '72%',
            background: 'linear-gradient(90deg, var(--accent-red), var(--accent-cyan))'
          }}
        />
      </div>
      <div className="apx-muted font-telemetry" style={{ letterSpacing: '0.08em' }}>
        {message}
      </div>
    </div>
  );
}
