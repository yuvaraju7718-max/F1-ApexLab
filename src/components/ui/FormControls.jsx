import React from 'react';

export function Input({ label, className = '', style, ...props }) {
  return (
    <div className="apx-field">
      {label && <label className="apx-label">{label}</label>}
      <input className={`apx-input ${className}`.trim()} style={style} {...props} />
    </div>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <div className="apx-field">
      {label && <label className="apx-label">{label}</label>}
      <select className={`apx-select ${className}`.trim()} {...props}>
        {children}
      </select>
    </div>
  );
}

export function ColorField({ label, hint, value, onChange }) {
  return (
    <div className="apx-inset apx-stack-sm">
      {label && <label className="apx-label">{label}</label>}
      <div className="apx-color-row">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="apx-color-picker"
          aria-label={label || 'Color picker'}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="apx-input font-mono"
          aria-label={`${label || 'Color'} hex value`}
        />
      </div>
      {hint && <p className="apx-muted">{hint}</p>}
    </div>
  );
}

export function ToggleSwitch({ checked, onChange, label }) {
  return (
    <label className="apx-switch">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
      />
      <span className="apx-switch-track" />
    </label>
  );
}
