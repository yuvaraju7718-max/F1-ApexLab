import React, { useState } from 'react';
import { 
  HardHat, 
  Save, 
  RotateCcw, 
  Download, 
  Check, 
  Sparkles, 
  Eye, 
  Shield 
} from 'lucide-react';
import HelmetViewer from '../components/HelmetViewer';
import { storageService } from '../services/storageService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';

const HELMET_THEMES = [
  { id: 'redbull', name: 'Red Bull Racing Bull', base: '#0f172a', accent: '#ef4444', visor: '#f59e0b', stripe: '#facc15' },
  { id: 'ferrari', name: 'Scuderia Corsa', base: '#b91c1c', accent: '#ffffff', visor: '#dc2626', stripe: '#ffffff' },
  { id: 'mercedes', name: 'Silver Arrow Synth', base: '#18181b', accent: '#00d2be', visor: '#00d2be', stripe: '#00d2be' },
  { id: 'mclaren', name: 'Papaya Speed', base: '#ff8000', accent: '#00d2be', visor: '#06b6d4', stripe: '#18181b' },
  { id: 'audi', name: 'Audi Vorsprung Titanium', base: '#27272a', accent: '#ef4444', visor: '#ef4444', stripe: '#94a3b8' },
  { id: 'cadillac', name: 'Cadillac V-Series Gold', base: '#09090b', accent: '#c5a059', visor: '#c5a059', stripe: '#dc2626' }
];

export default function HelmetDesigner() {
  const [helmetConfig, setHelmetConfig] = useState({
    id: `helmet_${Date.now()}`,
    name: 'Apex Custom Helmet Spec',
    baseColor: '#0f172a',
    accentColor: '#ef4444',
    visorColor: '#f59e0b',
    stripeColor: '#facc15',
    stripeStyle: 'dual', // dual, chevron, apex
    driverNumber: 1,
    initials: 'APX',
    finish: 'gloss', // gloss, matte, metallic
    theme: 'redbull'
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const updateConfig = (changes) => {
    setHelmetConfig(prev => ({ ...prev, ...changes }));
  };

  const applyTheme = (theme) => {
    f1Audio.playGearShift();
    updateConfig({
      theme: theme.id,
      baseColor: theme.base,
      accentColor: theme.accent,
      visorColor: theme.visor,
      stripeColor: theme.stripe
    });
  };

  const handleSave = () => {
    f1Audio.playClick();
    storageService.saveHelmet(helmetConfig);
    evaluateAchievements();

    try {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.8 }
      });
    } catch {
      // safe fallback
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row overflow-hidden bg-[#08090b]">
      {/* 3D Helmet Viewport (Dominant Left/Center Area) */}
      <div className="flex-1 h-3/5 lg:h-full relative p-3 lg:p-4 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-racing font-bold text-white tracking-wider flex items-center gap-1.5">
              <HardHat className="w-4 h-4 text-blue-500" />
              <span>HELMET LAB</span>
            </span>
            <span className="text-xs text-gray-500 hidden sm:inline">• 3D FIA COMPLIANT VISOR SUITE</span>
          </div>

          <button
            onClick={() => {
              f1Audio.playClick();
              applyTheme(HELMET_THEMES[0]);
            }}
            title="Reset to default theme"
            className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 w-full relative min-h-0">
          <HelmetViewer helmetConfig={helmetConfig} />
        </div>
      </div>

      {/* Control Panel (Right) */}
      <div className="w-full lg:w-96 h-2/5 lg:h-full border-t lg:border-t-0 lg:border-l border-white/10 glass-panel flex flex-col justify-between overflow-hidden shrink-0">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
          <h2 className="text-xs font-racing font-bold text-white tracking-wider">
            HELMET CUSTOMIZATION
          </h2>
          <button
            onClick={handleSave}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs transition-colors shadow-md shadow-red-950/40"
          >
            {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedSuccess ? 'SAVED' : 'SAVE TO GARAGE'}</span>
          </button>
        </div>

        {/* Customization Form */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Preset Themes */}
          <div>
            <label className="text-[11px] font-racing font-bold tracking-wider text-gray-400 uppercase block mb-2">
              Team Inspired Themes
            </label>
            <div className="grid grid-cols-2 gap-2">
              {HELMET_THEMES.map(t => (
                <button
                  key={t.id}
                  onClick={() => applyTheme(t)}
                  className={`p-2 rounded-xl text-left border text-xs transition-all ${
                    helmetConfig.theme === t.id 
                      ? 'bg-white/10 border-blue-500 text-white' 
                      : 'bg-black/20 border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="font-semibold">{t.name}</div>
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.base }}></span>
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.accent }}></span>
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.visor }}></span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Color Adjustments */}
          <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
            <div>
              <label className="text-xs text-gray-300 block mb-1.5">Helmet Shell Base Color</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={helmetConfig.baseColor}
                  onChange={(e) => updateConfig({ baseColor: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={helmetConfig.baseColor}
                  onChange={(e) => updateConfig({ baseColor: e.target.value })}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-300 block mb-1.5">Racing Stripes & Graphic Color</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={helmetConfig.stripeColor}
                  onChange={(e) => updateConfig({ stripeColor: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={helmetConfig.stripeColor}
                  onChange={(e) => updateConfig({ stripeColor: e.target.value })}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-300 block mb-1.5">Aerodynamic Visor Tint</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={helmetConfig.visorColor}
                  onChange={(e) => updateConfig({ visorColor: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={helmetConfig.visorColor}
                  onChange={(e) => updateConfig({ visorColor: e.target.value })}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-300 block mb-1.5">Aero Trim & Chin Fin Color</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={helmetConfig.accentColor}
                  onChange={(e) => updateConfig({ accentColor: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={helmetConfig.accentColor}
                  onChange={(e) => updateConfig({ accentColor: e.target.value })}
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Graphics & Number */}
          <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
            <div>
              <label className="text-xs text-gray-300 block mb-1.5">Stripe Graphic Pattern</label>
              <div className="grid grid-cols-3 gap-1.5">
                {['dual', 'chevron', 'apex'].map(s => (
                  <button
                    key={s}
                    onClick={() => updateConfig({ stripeStyle: s })}
                    className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border transition-colors ${
                      helmetConfig.stripeStyle === s 
                        ? 'bg-blue-600/30 border-blue-500 text-white font-bold' 
                        : 'bg-black/30 border-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-300 block mb-1.5">Driver Number</label>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={helmetConfig.driverNumber}
                  onChange={(e) => updateConfig({ driverNumber: parseInt(e.target.value) || 1 })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-gray-300 block mb-1.5">Initials</label>
                <input
                  type="text"
                  maxLength="4"
                  value={helmetConfig.initials}
                  onChange={(e) => updateConfig({ initials: e.target.value.toUpperCase() })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-racing font-bold"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
