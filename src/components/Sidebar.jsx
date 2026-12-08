import React from 'react';
import {
  LayoutDashboard,
  Palette,
  Users,
  Compass,
  Target,
  Warehouse,
  Settings as SettingsIcon
} from 'lucide-react';
import { f1Audio } from '../utils/audio';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'carstudio', label: 'Car Studio', icon: Palette },
  { id: 'drivers', label: 'Drivers', icon: Users },
  { id: 'trackmind', label: 'TrackMind', icon: Compass },
  { id: 'challenges', label: 'GridPredict', icon: Target },
  { id: 'garage', label: 'My Garage', icon: Warehouse },
  { id: 'settings', label: 'Settings', icon: SettingsIcon }
];

export default function Sidebar({ activePage, setActivePage }) {
  const handleNav = (id) => {
    f1Audio.playClick();
    setActivePage(id);
  };

  return (
    <aside className="apx-card apx-card-pad--sm apx-stack-sm" aria-label="Secondary navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item.id)}
            className={`apx-mobile-link ${isActive ? 'apx-mobile-link--active' : ''}`.trim()}
          >
            <span className="apx-row">
              <Icon size={16} />
              <span>{item.label}</span>
            </span>
          </button>
        );
      })}
    </aside>
  );
}
