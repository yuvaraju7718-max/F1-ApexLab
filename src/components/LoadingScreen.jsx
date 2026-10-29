import React from 'react';

export default function LoadingScreen({ message = 'INITIALIZING TELEMETRY STREAMS...' }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#08090b] flex flex-col items-center justify-center p-6 select-none scanline-effect">
      <div className="relative flex flex-col items-center max-w-sm w-full">
        {/* Animated F1 APEX Logo */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-blue-600 flex items-center justify-center font-racing font-black text-2xl text-white shadow-2xl shadow-red-600/40 mb-6 animate-pulse">
          APX
        </div>

        <div className="font-racing font-bold text-lg text-white tracking-widest mb-1 text-center">
          APEXLAB
        </div>
        <div className="text-xs text-red-500 font-telemetry tracking-widest mb-6">
          FORMULA 1 VIRTUAL PADDOCK
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/10 mb-3">
          <div className="h-full bg-gradient-to-r from-red-600 via-amber-400 to-blue-600 animate-[pulse_1s_infinite] w-3/4 rounded-full"></div>
        </div>

        <div className="text-[11px] font-telemetry text-gray-400 tracking-wider text-center">
          {message}
        </div>
      </div>
    </div>
  );
}
