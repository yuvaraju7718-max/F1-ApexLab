import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'apx-btn',
    `apx-btn--${variant}`,
    size !== 'md' ? `apx-btn--${size}` : '',
    fullWidth ? 'apx-btn--full' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}

export function IconButton({
  children,
  active = false,
  variant = '',
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'apx-btn-icon',
    active ? 'apx-btn-icon--active' : '',
    variant ? `apx-btn-icon--${variant}` : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
