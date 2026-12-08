import React from 'react';

export function Card({
  children,
  elevated = false,
  inset = false,
  padding = 'md',
  className = '',
  ...props
}) {
  const baseClass = inset ? 'apx-inset' : elevated ? 'apx-card--elevated' : 'apx-card';
  const padClass = inset ? '' : padding === 'sm' ? 'apx-card-pad--sm' : padding === 'none' ? '' : 'apx-card-pad';

  return (
    <div className={`${baseClass} ${padClass} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = 'neutral',
  live = false,
  liveColor = 'red',
  className = ''
}) {
  return (
    <span className={`apx-badge apx-badge--${variant} ${className}`.trim()}>
      {live && (
        <span
          className={`apx-live-dot ${liveColor === 'emerald' ? 'apx-live-dot--emerald' : ''}`.trim()}
        />
      )}
      {children}
    </span>
  );
}
