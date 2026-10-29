import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Eye, 
  Film, 
  Save, 
  Check, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { f1Audio } from '../utils/audio';

export default function Settings({ onReplayIntro }) {
  const [profile, setProfile] = useState(storageService.get('userProfile', { nickname: 'ApexDriver_01', bio: '' }));
  const [soundEnabled, setSoundEnabled] = useState(storageService.get('soundEnabled', true));
  const [reducedMotion, setReducedMotion] = useState(storageService.get('reducedMotion', false));
  const [skipIntroAlways, setSkipIntroAlways] = useState(storageService.get('skipIntroAlways', false));
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    f1Audio.playClick();
    storageService.set('userProfile', profile);
    storageService.set('soundEnabled', soundEnabled);
    storageService.set('reducedMotion', reducedMotion);
    storageService.set('skipIntroAlways', skipIntroAlways);

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleResetData = () => {
    f1Audio.playClick();
    storageService.resetToDefaults();
    window.location.reload();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="flex items-center space-x-2 text-xs font-telemetry text-red-500 mb-1">
          <SettingsIcon className="w-4 h-4" />
          <span>SYSTEM PREFERENCES & TELEMETRY PROFILE</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-racing font-black text-white tracking-wide">
          SETTINGS & ACCESSIBILITY
        </h1>
        <p className="text-xs text-gray-400">
          Configure your local paddock experience, manage cinematic playback, and adjust audio options.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* User Profile Info */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-racing font-bold text-white tracking-wider flex items-center space-x-2">
            <span>DRIVER PROFILE</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Paddock Call-Sign / Nickname</label>
              <input
                type="text"
                value={profile.nickname}
                onChange={(e) => setProfile({ ...profile, nickname: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-racing font-bold"
                placeholder="ApexDriver_01"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Bio / Motorsport Focus</label>
              <input
                type="text"
                value={profile.bio || ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="Aerodynamics & Pit Wall Strategy"
              />
            </div>
          </div>
        </div>

        {/* Cinematic & Accessibility Preferences */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-5">
          <h2 className="text-sm font-racing font-bold text-white tracking-wider">
            CINEMATIC & AUDIO SETTINGS
          </h2>

          <div className="space-y-4">
            {/* Replay 3D Intro Button */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/30 border border-white/5">
              <div>
                <div className="text-xs font-semibold text-white flex items-center space-x-2">
                  <Film className="w-4 h-4 text-red-500" />
                  <span>Replay 3D Opening Cinematic</span>
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  Launch the 4-scene Red Bull-inspired F1 car entrance, driver helmet removal, and starting lights.
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  f1Audio.playGearShift();
                  onReplayIntro();
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs transition-colors shrink-0 shadow-md shadow-red-950/40"
              >
                REPLAY INTRO
              </button>
            </div>

            {/* Skip Intro Always Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/30 border border-white/5">
              <div>
                <div className="text-xs font-semibold text-white">Always Skip Opening Cinematic</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  Directly load into the dashboard when opening ApexLab.
                </div>
              </div>
              <input
                type="checkbox"
                checked={skipIntroAlways}
                onChange={(e) => setSkipIntroAlways(e.target.checked)}
                className="w-5 h-5 accent-red-600 cursor-pointer"
              />
            </div>

            {/* Audio Effects Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/30 border border-white/5">
              <div>
                <div className="text-xs font-semibold text-white">Synthesized Engine Audio</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  Enable client-side synthesized V6 hybrid revs, visor snap, and gear shifts.
                </div>
              </div>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="w-5 h-5 accent-red-600 cursor-pointer"
              />
            </div>

            {/* Reduced Motion Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/30 border border-white/5">
              <div>
                <div className="text-xs font-semibold text-white">Reduced Motion Mode</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  Bypasses high-speed rotational sweeps and heavy transitions for accessibility.
                </div>
              </div>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="w-5 h-5 accent-red-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs shadow-lg shadow-red-950/40 transition-colors"
          >
            {savedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedSuccess ? 'PREFERENCES SAVED' : 'SAVE PREFERENCES'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="text-xs text-gray-500 hover:text-red-400 transition-colors"
          >
            Reset local browser data
          </button>
        </div>
      </form>

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 space-y-3 animate-fadeIn">
          <div className="flex items-center space-x-2 text-xs font-racing font-bold text-red-400">
            <AlertTriangle className="w-4 h-4" />
            <span>CONFIRM LOCAL STORAGE DATA RESET</span>
          </div>
          <p className="text-xs text-gray-300">
            This will reset all saved cars, custom helmets, favourites, and prediction histories back to initial defaults. Are you sure?
          </p>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetData}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
            >
              YES, RESET ALL DATA
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs"
            >
              CANCEL
            </button>
          </div>
        </div>
      )}

      {/* Architecture Disclaimer */}
      <div className="p-4 rounded-2xl bg-black/20 border border-white/5 text-[11px] text-gray-500 space-y-1">
        <div className="font-racing font-bold text-gray-400">APEXLAB ARCHITECTURAL SPECIFICATION</div>
        <p>
          100% frontend-only client architecture. Three.js WebGL 3D rendering. All race calendar data, verified results, and telemetry profiles are bundled and offline capable without external backend servers.
        </p>
      </div>
    </div>
  );
}
