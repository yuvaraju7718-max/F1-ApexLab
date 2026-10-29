import React from 'react';
import { Heart, Compass, MapPin, Gauge, Sparkles, ArrowRight, Palette } from 'lucide-react';
import { f1Audio } from '../utils/audio';

export default function CircuitCard({ circuit, isFavorite, onToggleFavorite, onLearnMore, onGenerateLivery }) {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50">
      {/* Top Header */}
      <div className="p-5 pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-base">{circuit.flag}</span>
            <span className="text-xs font-mono font-bold text-gray-400">ROUND {circuit.round}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600/10 border border-red-500/30 text-red-400 font-telemetry">
              {circuit.difficulty}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                f1Audio.playClick();
                onToggleFavorite(circuit.id);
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

        <h3 className="text-base font-racing font-bold text-white group-hover:text-red-400 transition-colors line-clamp-1">
          {circuit.name}
        </h3>
        <p className="text-xs text-gray-400 flex items-center space-x-1 mt-0.5">
          <MapPin className="w-3 h-3 text-red-500" />
          <span>{circuit.location}, {circuit.country}</span>
        </p>
      </div>

      {/* Circuit Map SVG Canvas Display */}
      <div className="px-5 py-3 relative">
        <div className="w-full h-36 bg-black/40 rounded-xl border border-white/5 flex items-center justify-center p-3 relative overflow-hidden group-hover:border-red-500/30 transition-colors">
          <svg viewBox="0 0 450 400" className="w-full h-full filter drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">
            {/* Track Underline */}
            <path
              d={circuit.svgPath}
              fill="none"
              stroke="#222836"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Active Racing Line */}
            <path
              d={circuit.svgPath}
              fill="none"
              stroke="#ef4444"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-500 group-hover:stroke-red-400"
            />
            {/* Start / Finish Grid */}
            <circle cx="100" cy="280" r="5" fill="#facc15" />
          </svg>
          <div className="absolute bottom-2 right-2 text-[9px] font-telemetry text-gray-500 tracking-wider">
            {circuit.raceDirection.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Track Stats Ticker */}
      <div className="px-5">
        <div className="grid grid-cols-3 gap-2 py-2 border-y border-white/5 text-center bg-black/20 rounded-lg">
          <div>
            <div className="text-[10px] text-gray-500 font-telemetry">LENGTH</div>
            <div className="text-xs font-racing font-bold text-white">{circuit.circuitLengthKm} km</div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-telemetry">CORNERS</div>
            <div className="text-xs font-racing font-bold text-white">{circuit.corners}</div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-telemetry">DRS</div>
            <div className="text-xs font-racing font-bold text-white">{circuit.drsZones} ZONES</div>
          </div>
        </div>

        {/* Lap record */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-gray-400">
          <span>Lap Record:</span>
          <span className="font-mono text-gray-200 font-semibold">
            {circuit.lapRecord.time} ({circuit.lapRecord.driver})
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-5 pt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            f1Audio.playClick();
            onLearnMore(circuit);
          }}
          className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-200 font-semibold transition-colors"
        >
          <span>Track Guide</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => {
            f1Audio.playGearShift();
            onGenerateLivery(circuit);
          }}
          className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-xs text-red-400 font-semibold transition-colors"
          title="Open Car Studio with livery inspired by this circuit"
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Theme Car</span>
        </button>
      </div>
    </div>
  );
}
