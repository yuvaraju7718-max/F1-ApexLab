import React from 'react';
import { Heart, Trophy, Flag, Zap, ArrowRight, Palette } from 'lucide-react';
import { getTeamById } from '../data/teams';
import { f1Audio } from '../utils/audio';

export default function DriverCard({ driver, isFavorite, onToggleFavorite, onViewProfile, onDesignCar }) {
  const team = getTeamById(driver.teamId);

  return (
    <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50">
      {/* Top Banner with Team Color Stripe */}
      <div 
        className="h-1.5 w-full"
        style={{ background: team.primaryColor || '#ef4444' }}
      />

      <div className="p-5 flex-1 flex flex-col justify-between">
        {/* Header: Driver Number & Favorite */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span 
              className="text-2xl font-racing font-black tracking-tighter"
              style={{ color: team.primaryColor || '#fff' }}
            >
              #{driver.number}
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300 font-medium">
                {driver.flag} {driver.countryCode}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  f1Audio.playClick();
                  onToggleFavorite(driver.id);
                }}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isFavorite 
                    ? 'bg-red-500/20 border-red-500 text-red-500' 
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                }`}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Driver Portrait Avatar / Abstract Helmet */}
          <div 
            className="w-full h-32 rounded-xl mb-4 relative overflow-hidden flex items-center justify-center p-3"
            style={{ background: driver.avatarGradient || 'linear-gradient(135deg, #1f2937, #111827)' }}
          >
            <div className="absolute inset-0 bg-black/20" />
            <div className="relative text-center z-10">
              <div className="text-4xl mb-1 filter drop-shadow">🏎️</div>
              <div className="text-xs font-racing font-bold text-white tracking-widest uppercase opacity-90">
                {team.shortName}
              </div>
            </div>
            {driver.worldChampionships > 0 && (
              <div className="absolute top-2 right-2 flex items-center space-x-1 px-2 py-0.5 rounded bg-black/60 border border-yellow-500/40 text-[10px] text-yellow-400 font-bold">
                <Trophy className="w-3 h-3 text-yellow-400" />
                <span>{driver.worldChampionships}x WDC</span>
              </div>
            )}
          </div>

          {/* Driver Name & Team */}
          <h3 className="text-lg font-racing font-bold text-white group-hover:text-red-400 transition-colors">
            {driver.name}
          </h3>
          <p className="text-xs text-gray-400 mb-3">{team.name}</p>

          <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed mb-4">
            {driver.shortBio}
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/5 text-center my-2 bg-black/20 rounded-lg">
          <div>
            <div className="text-[10px] text-gray-500 font-telemetry">WINS</div>
            <div className="text-sm font-racing font-bold text-white">{driver.raceWins}</div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-telemetry">PODIUMS</div>
            <div className="text-sm font-racing font-bold text-white">{driver.podiums}</div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-telemetry">POLES</div>
            <div className="text-sm font-racing font-bold text-white">{driver.polePositions}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-2">
          <button
            onClick={() => {
              f1Audio.playClick();
              onViewProfile(driver);
            }}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-200 font-semibold transition-colors"
          >
            <span>Telemetry</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              f1Audio.playGearShift();
              onDesignCar(driver);
            }}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-xs text-red-400 font-semibold transition-colors"
            title="Design a car for this driver"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Design Car</span>
          </button>
        </div>
      </div>
    </div>
  );
}
