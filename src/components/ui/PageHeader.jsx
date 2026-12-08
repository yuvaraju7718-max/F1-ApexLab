import React from 'react';

export function PageHeader({ kicker, kickerTone = 'red', icon: Icon, title, subtitle, actions }) {
  return (
    <header className="apx-page-header">
      <div className="apx-page-header-copy">
        {kicker && (
          <div className={`apx-kicker ${kickerTone === 'cyan' ? 'apx-kicker--cyan' : ''}`.trim()}>
            {Icon && <Icon size={15} />}
            <span>{kicker}</span>
          </div>
        )}
        <h1 className="apx-page-title">{title}</h1>
        {subtitle && <p className="apx-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="apx-page-header-actions">{actions}</div>}
    </header>
  );
}
