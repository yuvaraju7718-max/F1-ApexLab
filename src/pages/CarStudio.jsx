import React, { useState, useEffect } from 'react';
import { 
  Palette, 
  RotateCcw, 
  Save, 
  Copy, 
  Download, 
  Upload, 
  Undo, 
  Redo, 
  Check, 
  Gauge, 
  Sparkles,
  Info,
  Car,
  Layers,
  Heart,
  Sliders,
  ChevronRight
} from 'lucide-react';
import CarViewer from '../components/CarViewer';
import { DESIGN_PRESETS, getPresetById } from '../data/designPresets';
import { storageService } from '../services/storageService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';

const COMPONENT_CATEGORIES = [
  { id: 'chassis', label: 'Body & Monocoque' },
  { id: 'aero', label: 'Wings & Aero Angle' },
  { id: 'sidepods', label: 'Sidepods & Halo' },
  { id: 'wheels', label: 'Wheels & Calipers' },
  { id: 'identity', label: 'Driver & Livery Stripes' },
  { id: 'engineering', label: 'Aero Telemetry' }
];

export default function CarStudio({ initialPreset = null }) {
  const [presets] = useState(DESIGN_PRESETS);
  const [selectedPresetId, setSelectedPresetId] = useState(initialPreset?.id || 'redbull');

  const [carConfig, setCarConfig] = useState(() => {
    return initialPreset ? { ...initialPreset } : { ...DESIGN_PRESETS[0] };
  });

  const [activeCategory, setActiveCategory] = useState('chassis');
  const [history, setHistory] = useState([carConfig]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (initialPreset) {
      setCarConfig({ ...initialPreset });
      setSelectedPresetId(initialPreset.presetId || initialPreset.id);
    }
  }, [initialPreset]);

  const updateCar = (changes) => {
    const updated = { ...carConfig, ...changes };
    setCarConfig(updated);

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updated);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      f1Audio.playClick();
      const prev = history[historyIndex - 1];
      setCarConfig(prev);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      f1Audio.playClick();
      const next = history[historyIndex + 1];
      setCarConfig(next);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const applyPreset = (preset) => {
    f1Audio.playGearShift();
    setSelectedPresetId(preset.id);
    updateCar({
      ...preset,
      name: `${preset.name} (Custom)`,
      id: `car_${Date.now()}`
    });
  };

  const handleSave = () => {
    f1Audio.playClick();
    storageService.saveCar({
      ...carConfig,
      name: carConfig.name || `${carConfig.customName || 'Apex'} Aero Spec`,
      isFavorite
    });

    evaluateAchievements();

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#ef4444', '#3b82f6', '#f59e0b']
      });
    } catch {
      // safe fallback
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleExportJson = () => {
    f1Audio.playClick();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(carConfig, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${carConfig.customName || 'ApexLab-Car'}-config.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.bodyColor && parsed.aeroConfig) {
          updateCar(parsed);
          f1Audio.playClick();
        } else {
          alert('Invalid car configuration file.');
        }
      } catch (err) {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // Educational Aerodynamic Calculations
  const calculateEngineeringAttributes = () => {
    const wing = carConfig.aeroConfig?.wingAngle || 'medium';
    const sidepod = carConfig.aeroConfig?.sidepodStyle || 'undercut';
    const floor = carConfig.aeroConfig?.floorVenturi || 'ground-effect-max';

    let downforceKg = wing === 'high' ? 1480 : wing === 'low' ? 1040 : 1260;
    let dragCd = wing === 'high' ? 0.78 : wing === 'low' ? 0.59 : 0.68;
    let coolingEfficiency = sidepod === 'undercut' ? 94 : sidepod === 'slim' ? 86 : 98;
    let stabilityRating = wing === 'high' ? 95 : wing === 'low' ? 82 : 89;
    let corneringBalance = floor === 'ground-effect-max' ? 51.5 : 49.0;
    let tyreDegradationFactor = wing === 'high' ? 'Low Thermal Sliding' : wing === 'low' ? 'Moderate High-Speed Wear' : 'Balanced Wear';

    return {
      downforceKg,
      dragCd,
      coolingEfficiency,
      stabilityRating,
      corneringBalance,
      tyreDegradationFactor
    };
  };

  const aeroStats = calculateEngineeringAttributes();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-telemetry text-red-500 mb-1">
            <Car className="w-4 h-4" />
            <span>INTERACTIVE 3D AERODYNAMICS STUDIO</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-racing font-black text-white tracking-wide">
            CAR STUDIO
          </h1>
          <p className="text-xs text-gray-400">
            Configure ground-effect aerodynamic surfaces, liveries, and materials in real-time 3D.
          </p>
        </div>

        {/* Action Controls Header */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Undo / Redo */}
          <div className="flex items-center p-1 bg-black/40 border border-white/10 rounded-xl">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              title="Undo change"
              className="p-2 rounded-lg text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Undo className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              title="Redo change"
              className="p-2 rounded-lg text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Redo className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                f1Audio.playClick();
                setCarConfig({ ...DESIGN_PRESETS[0] });
              }}
              title="Reset configuration"
              className="p-2 rounded-lg text-gray-400 hover:text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* JSON Export / Import */}
          <button
            onClick={handleExportJson}
            title="Export JSON Configuration"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-300 font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <label className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-300 font-medium cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs tracking-wider shadow-lg shadow-red-950/40 transition-all hover:scale-105"
          >
            {saveSuccess ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
            <span>{saveSuccess ? 'SAVED TO GARAGE' : 'SAVE BUILD'}</span>
          </button>
        </div>
      </div>

      {/* Main 3D Viewport - Spacious, Open Stage */}
      <div className="w-full h-[480px] sm:h-[560px] lg:h-[620px] rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative">
        <CarViewer 
          carConfig={carConfig} 
          onExportPng={() => {
            evaluateAchievements();
          }} 
        />
      </div>

      {/* Preset Livery Inspirations Carousel */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-racing font-bold text-white tracking-wider">
              LIVERY INSPIRATIONS
            </h3>
            <p className="text-xs text-gray-400">Select any official 2026 fan-inspired concept</p>
          </div>
          <span className="text-xs text-gray-500 font-mono">12 PRESETS</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {presets.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset)}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  isSelected 
                    ? 'bg-red-600/20 border-red-500 text-white shadow-lg shadow-red-950/30' 
                    : 'bg-black/30 border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center space-x-1.5 mb-2">
                  <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: preset.bodyColor }} />
                  <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: preset.frontWingColor }} />
                  <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: preset.wheelRimColor }} />
                </div>
                <div className="font-racing font-bold text-xs text-white line-clamp-1">
                  {preset.name.split(':')[0]}
                </div>
                <div className="text-[10px] text-gray-500 capitalize">{preset.paintFinish} Finish</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Customization Workspace */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
        {/* Category Tabs */}
        <div className="flex space-x-2 overflow-x-auto pb-2 border-b border-white/10">
          {COMPONENT_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => { f1Audio.playClick(); setActiveCategory(cat.id); }}
                className={`px-4 py-2.5 rounded-xl text-xs font-racing font-bold tracking-wider shrink-0 transition-colors ${
                  isActive 
                    ? 'bg-red-600 text-white shadow-md shadow-red-950/40' 
                    : 'bg-black/30 border border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Chassis & Monocoque */}
        {activeCategory === 'chassis' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Monocoque Body Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.bodyColor || '#10223d'}
                  onChange={(e) => updateCar({ bodyColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.bodyColor || '#10223d'}
                  onChange={(e) => updateCar({ bodyColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <p className="text-[11px] text-gray-500">Main chassis survival cell paint coating.</p>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Nose Cone Tip Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.noseColor || carConfig.bodyColor || '#10223d'}
                  onChange={(e) => updateCar({ noseColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.noseColor || carConfig.bodyColor || '#10223d'}
                  onChange={(e) => updateCar({ noseColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <p className="text-[11px] text-gray-500">Crash structure & front impact zone.</p>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Paint Finish Texture</label>
              <div className="grid grid-cols-2 gap-2">
                {['matte', 'gloss', 'metallic', 'carbon'].map((finish) => (
                  <button
                    key={finish}
                    onClick={() => updateCar({ paintFinish: finish })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition-all ${
                      carConfig.paintFinish === finish
                        ? 'bg-red-600 border-red-500 text-white font-bold'
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {finish}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-gray-500">Affects specular reflection and roughness.</p>
            </div>
          </div>
        )}

        {/* Tab 2: Wings & Aero */}
        {activeCategory === 'aero' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Front Wing Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.frontWingColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ frontWingColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.frontWingColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ frontWingColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <p className="text-[11px] text-gray-500">Front mainplane and cascade flaps.</p>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Rear Wing & DRS Flap Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.rearWingColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ rearWingColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.rearWingColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ rearWingColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <p className="text-[11px] text-gray-500">High downforce rear foil and endplates.</p>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Aerodynamic Downforce Trim</label>
              <div className="grid grid-cols-3 gap-2">
                {['low', 'medium', 'high'].map((angle) => (
                  <button
                    key={angle}
                    onClick={() => updateCar({
                      aeroConfig: { ...carConfig.aeroConfig, wingAngle: angle }
                    })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                      carConfig.aeroConfig?.wingAngle === angle
                        ? 'bg-red-600 border-red-500 text-white font-bold'
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {angle} AoA
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-gray-500">Adjusts angle-of-attack for low drag or maximum grip.</p>
            </div>
          </div>
        )}

        {/* Tab 3: Sidepods & Halo */}
        {activeCategory === 'sidepods' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Sidepods Radiator Body Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.sidepodsColor || '#0a172a'}
                  onChange={(e) => updateCar({ sidepodsColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.sidepodsColor || '#0a172a'}
                  onChange={(e) => updateCar({ sidepodsColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Halo Titanium Structure Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.haloColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ haloColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.haloColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ haloColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Sidepod Aerodynamic Architecture</label>
              <div className="grid grid-cols-3 gap-2">
                {['undercut', 'downwash', 'slim'].map((style) => (
                  <button
                    key={style}
                    onClick={() => updateCar({
                      aeroConfig: { ...carConfig.aeroConfig, sidepodStyle: style }
                    })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                      carConfig.aeroConfig?.sidepodStyle === style
                        ? 'bg-red-600 border-red-500 text-white font-bold'
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Wheels & Calipers */}
        {activeCategory === 'wheels' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Wheel Rim & Aero Cover Tint</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.wheelRimColor || '#fcd800'}
                  onChange={(e) => updateCar({ wheelRimColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.wheelRimColor || '#fcd800'}
                  onChange={(e) => updateCar({ wheelRimColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Brembo Brake Calipers Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={carConfig.brakeColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ brakeColor: e.target.value })}
                  className="w-12 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={carConfig.brakeColor || '#ea1d2d'}
                  onChange={(e) => updateCar({ brakeColor: e.target.value })}
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Identity & Numbers */}
        {activeCategory === 'identity' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Chassis Designation Name</label>
              <input
                type="text"
                value={carConfig.customName || 'APX-2026'}
                onChange={(e) => updateCar({ customName: e.target.value })}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-racing font-bold"
                placeholder="e.g. APX-RB26"
              />
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Driver Racing Number</label>
              <input
                type="number"
                min="1"
                max="99"
                value={carConfig.driverNumber ?? 1}
                onChange={(e) => updateCar({ driverNumber: parseInt(e.target.value) || 1 })}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono font-bold"
              />
            </div>

            <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-3">
              <label className="text-xs font-semibold text-gray-300 block">Livery Graphic Stripes Pattern</label>
              <div className="grid grid-cols-2 gap-2">
                {['bull-horns', 'arrows', 'classic-stripes', 'modern-split'].map((pattern) => (
                  <button
                    key={pattern}
                    onClick={() => updateCar({ stripeStyle: pattern })}
                    className={`py-2 px-2 rounded-xl text-[11px] capitalize border transition-all ${
                      carConfig.stripeStyle === pattern
                        ? 'bg-red-600 border-red-500 text-white font-bold'
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {pattern.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Aero Telemetry (Engineering Mode) */}
        {activeCategory === 'engineering' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-2xl text-xs text-red-300 flex items-start space-x-3">
              <Info className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-racing font-bold text-white block mb-0.5">EDUCATIONAL AERODYNAMIC ESTIMATION MODEL</span>
                These figures are calculated locally based on your front/rear wing AoA, floor venturi, and sidepod undercut choices.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                <div className="text-xs font-telemetry text-gray-400">DOWNFORCE (@ 250 KM/H)</div>
                <div className="text-2xl font-racing font-bold text-white">{aeroStats.downforceKg} kgf</div>
                <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: `${(aeroStats.downforceKg / 1600) * 100}%` }} />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                <div className="text-xs font-telemetry text-gray-400">DRAG COEFFICIENT</div>
                <div className="text-2xl font-racing font-bold text-amber-400">{aeroStats.dragCd} Cd</div>
                <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(aeroStats.dragCd / 1.0) * 100}%` }} />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                <div className="text-xs font-telemetry text-gray-400">COOLING EFFICIENCY</div>
                <div className="text-2xl font-racing font-bold text-cyan-400">{aeroStats.coolingEfficiency}%</div>
                <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${aeroStats.coolingEfficiency}%` }} />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                <div className="text-xs font-telemetry text-gray-400">HIGH-SPEED STABILITY</div>
                <div className="text-2xl font-racing font-bold text-emerald-400">{aeroStats.stabilityRating}/100</div>
                <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${aeroStats.stabilityRating}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
