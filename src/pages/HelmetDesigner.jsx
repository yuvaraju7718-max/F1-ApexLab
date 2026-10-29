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
    stripeStyle: 'dual',
    driverNumber: 1,
    initials: 'APX',
    finish: 'gloss',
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-telemetry text-blue-400 mb-1">
            <HardHat className="w-4 h-4" />
            <span>FIA 8860-2018 HOMOLOGATED HELMET STUDIO</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-racing font-black text-white tracking-wide">
            HELMET LAB
          </h1>
          <p className="text-xs text-gray-400">
            Craft your personalized aerodynamic helmet shell, custom visor tint, and racing numbers.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              f1Audio.playClick();
              applyTheme(HELMET_THEMES[0]);
            }}
            title="Reset to default theme"
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleSave}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-racing font-bold text-xs tracking-wider shadow-lg shadow-blue-950/40 transition-all hover:scale-105"
          >
            {savedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedSuccess ? 'SAVED TO GARAGE' : 'SAVE HELMET'}</span>
          </button>
        </div>
      </div>

      {/* Main 3D Helmet Viewport */}
      <div className="w-full h-[450px] sm:h-[540px] rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative">
        <HelmetViewer helmetConfig={helmetConfig} />
      </div>

      {/* Theme Presets */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
        <h3 className="text-sm font-racing font-bold text-white tracking-wider">
          OFFICIAL THEME INSPIRATIONS
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {HELMET_THEMES.map((theme) => {
            const isSelected = helmetConfig.theme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => applyTheme(theme)}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  isSelected 
                    ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-950/30' 
                    : 'bg-black/30 border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center space-x-1 mb-2">
                  <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ background: theme.base }} />
                  <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ background: theme.accent }} />
                  <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ background: theme.visor }} />
                </div>
                <div className="font-racing font-bold text-xs text-white line-clamp-1">{theme.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Customization Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Base Shell */}
        <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-3">
          <label className="text-xs font-semibold text-gray-300 block">Carbon Shell Color</label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={helmetConfig.baseColor}
              onChange={(e) => updateConfig({ baseColor: e.target.value })}
              className="w-10 h-10 rounded-xl border border-white/20 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={helmetConfig.baseColor}
              onChange={(e) => updateConfig({ baseColor: e.target.value })}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <p className="text-[11px] text-gray-500">Outer impact protection composite.</p>
        </div>

        {/* Visor Tint */}
        <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-3">
          <label className="text-xs font-semibold text-gray-300 block">Aerodynamic Visor Tint</label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={helmetConfig.visorColor}
              onChange={(e) => updateConfig({ visorColor: e.target.value })}
              className="w-10 h-10 rounded-xl border border-white/20 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={helmetConfig.visorColor}
              onChange={(e) => updateConfig({ visorColor: e.target.value })}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <p className="text-[11px] text-gray-500">Anti-fog polarized polycarbonate shield.</p>
        </div>

        {/* Racing Stripes */}
        <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-3">
          <label className="text-xs font-semibold text-gray-300 block">Stripe Decal Graphic</label>
          <div className="flex items-center space-x-3 mb-2">
            <input
              type="color"
              value={helmetConfig.stripeColor}
              onChange={(e) => updateConfig({ stripeColor: e.target.value })}
              className="w-10 h-10 rounded-xl border border-white/20 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={helmetConfig.stripeColor}
              onChange={(e) => updateConfig({ stripeColor: e.target.value })}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['dual', 'chevron', 'apex'].map((s) => (
              <button
                key={s}
                onClick={() => updateConfig({ stripeStyle: s })}
                className={`py-1.5 rounded-lg text-[10px] capitalize border transition-colors ${
                  helmetConfig.stripeStyle === s
                    ? 'bg-blue-600/30 border-blue-500 text-white font-bold'
                    : 'bg-black/30 border-white/5 text-gray-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Driver Identity */}
        <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-3">
          <label className="text-xs font-semibold text-gray-300 block">Number & Initials</label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-gray-400">Number</span>
              <input
                type="number"
                min="1"
                max="99"
                value={helmetConfig.driverNumber}
                onChange={(e) => updateConfig({ driverNumber: parseInt(e.target.value) || 1 })}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-mono font-bold"
              />
            </div>
            <div>
              <span className="text-[10px] text-gray-400">Initials</span>
              <input
                type="text"
                maxLength="4"
                value={helmetConfig.initials}
                onChange={(e) => updateConfig({ initials: e.target.value.toUpperCase() })}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-racing font-bold"
              />
            </div>
          </div>
          <p className="text-[11px] text-gray-500">Rendered onto dynamic helmet canvas texture.</p>
        </div>
      </div>
    </div>
  );
}
