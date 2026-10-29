import React from 'react';
import { 
  LayoutDashboard, 
  Palette, 
  Users, 
  Compass, 
  Target, 
  Warehouse, 
  Settings as SettingsIcon,
  HardHat,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { f1Audio } from '../utils/audio';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { id: 'carstudio', label: 'Car Studio', icon: Palette, badge: '3D' },
  { id: 'drivers', label: 'Drivers', icon: Users, badge: '22' },
  { id: 'helmetdesigner', label: 'Helmet Lab', icon: HardHat, badge: '3D' },
  { id: 'trackmind', label: 'TrackMind', icon: Compass, badge: '24' },
  { id: 'challenges', label: 'GridPredict', icon: Target, badge: 'LIVE' },
  { id: 'garage', label: 'My Garage', icon: Warehouse, badge: null },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, badge: null },
];

export default function Sidebar({ activePage, setActivePage }) {
  const handleNav = (id) => {
    f1Audio.playClick();
    setActivePage(id);
  };

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="w-64 border-r border-white/10 glass-panel flex flex-col justify-between hidden md:flex shrink-0">
        <div className="p-4 space-y-6">
          <div className="px-3 py-2">
            <span className="text-[11px] font-racing font-bold tracking-widest text-gray-500 uppercase">
              Main Operations
            </span>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive 
                      ? 'bg-gradient-to-r from-red-600/20 to-transparent border border-red-500/40 text-white shadow-lg shadow-red-950/20' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-red-500' : 'text-gray-400'}`} />
                    <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    {item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        item.badge === '3D' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
                        item.badge === 'LIVE' ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse' :
                        'bg-white/10 text-gray-300'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-red-500" />}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Telemetry Info Box */}
        <div className="p-4 border-t border-white/10">
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-gray-400 font-telemetry">
              <span>SIM ENGINE</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                ACTIVE
              </span>
            </div>
            <div className="text-[11px] text-gray-500 leading-tight">
              ApexLab 2026 Season Spec. Offline-first architecture.
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Floating Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-xl border-t border-white/10 px-2 py-1.5 flex justify-around">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-lg text-[10px] ${
                isActive ? 'text-red-500 font-bold' : 'text-gray-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-1" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => handleNav('garage')}
          className={`flex flex-col items-center justify-center p-2 rounded-lg text-[10px] ${
            activePage === 'garage' ? 'text-red-500 font-bold' : 'text-gray-400'
          }`}
        >
          <Warehouse className="w-4 h-4 mb-1" />
          <span>Garage</span>
        </button>
      </nav>
    </>
  );
}
