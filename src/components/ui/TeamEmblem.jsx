import React from 'react';

/**
 * Compact geometric motorsport crest representing an F1 team's visual identity.
 */
export function TeamEmblem({ team, size = 34 }) {
  const primary = team?.primaryColor || '#1b2026';
  const secondary = team?.secondaryColor || '#00d2be';
  const accent = team?.accentColor || '#ffffff';
  const code = team?.code || 'F1';

  return (
    <div
      className="apx-team-emblem"
      style={{
        width: size,
        height: size,
        borderColor: secondary,
        background: `linear-gradient(145deg, ${primary} 0%, #0b0f18 100%)`
      }}
      aria-hidden="true"
    >
      <span
        className="apx-team-emblem__bar"
        style={{ background: accent }}
      />
      <span className="apx-team-emblem__code">{code}</span>
    </div>
  );
}
