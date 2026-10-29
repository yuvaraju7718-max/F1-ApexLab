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
  Sliders, 
  Gauge, 
  Sparkles,
  Info,
  Car,
  Layers,
  Heart
} from 'lucide-react';
import CarViewer from '../components/CarViewer';
import { DESIGN_PRESETS, getPresetById } from '../data/designPresets';
import { storageService } from '../services/storageService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';

const COMPONENT_CATEGORIES = [
  { id: 'chassis', label: 'Body & Chassis' },
  { id: 'aero', label: 'Wings & Aero' },
  { id: 'sidepods', label: 'Sidepods & Floor' },
  { id: 'wheels', label: 'Wheels & Brakes' },
  { id: 'identity', label: 'Driver & Livery' }
];

export default function CarStudio({ initialPreset = null }) {
  const [presets] = useState(DESIGN_PRESETS);
  const [selectedPresetId, setSelectedPresetId] = useState(initialPreset?.id || 'redbull');

  // Car State
  const [carConfig, setCarConfig] = useState(() => {
    return initialPreset ? { ...initialPreset } : { ...DESIGN_PRESETS[0] };
  });

  const [activeCategory, setActiveCategory] = useState('chassis');
  const [activeTab, setActiveTab] = useState('design'); // 'design' | 'engineering'
  const [history, setHistory] = useState([carConfig]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // When initialPreset is passed externally (e.g. from Drivers or TrackMind)
  useEffect(() => {
    if (initialPreset) {
      setCarConfig({ ...initialPreset });
      setSelectedPresetId(initialPreset.presetId || initialPreset.id);
    }
  }, [initialPreset]);

  // Push to undo/redo history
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

  // Educational Aerodynamic / Engineering Calculations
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
    <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row overflow-hidden bg-[#08090b]">
      {/* 3D Interactive Viewport (Dominant Left/Center Area) */}
      <div className="flex-1 h-3/5 lg:h-full relative p-3 lg:p-4 flex flex-col">
        {/* Top Viewport Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-racing font-bold text-white tracking-wider flex items-center gap-1.5">
              <Car className="w-4 h-4 text-red-500" />
              <span>CAR STUDIO</span>
            </span>
            <span className="text-xs text-gray-500 hidden sm:inline">• 3D AERODYNAMIC LABORATORY</span>
          </div>

          {/* Undo / Redo / Reset Bar */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              title="Undo change"
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              title="Redo change"
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                f1Audio.playClick();
                setCarConfig({ ...DESIGN_PRESETS[0] });
              }}
              title="Reset to default"
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              title="Toggle Favorite"
              className={`p-1.5 rounded-lg border transition-colors ${
                isFavorite ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-white/5 border-white/10 text-gray-400'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* 3D Canvas Box */}
        <div className="flex-1 w-full relative min-h-0">
          <CarViewer 
            carConfig={carConfig} 
            onExportPng={() => {
              evaluateAchievements();
            }} 
          />
        </div>
      </div>

      {/* Control & Customization Side Panel (Right) */}
      <div className="w-full lg:w-96 h-2/5 lg:h-full border-t lg:border-t-0 lg:border-l border-white/10 glass-panel flex flex-col justify-between overflow-hidden shrink-0">
        {/* Panel Tabs */}
        <div className="p-3 border-b border-white/10 flex items-center justify-between bg-black/40">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => { f1Audio.playClick(); setActiveTab('design'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-racing font-bold tracking-wider transition-colors ${
                activeTab === 'design' 
                  ? 'bg-red-600 text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              DESIGN
            </button>
            <button
              onClick={() => { f1Audio.playClick(); setActiveTab('engineering'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-racing font-bold tracking-wider transition-colors flex items-center space-x-1.5 ${
                activeTab === 'engineering' 
                  ? 'bg-red-600 text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>AERO SPECS</span>
            </button>
          </div>

          {/* Save / Export Shortcuts */}
          <div className="flex items-center space-x-1">
            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs shadow-md shadow-red-950/40 transition-all"
            >
              {saveSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saveSuccess ? 'SAVED' : 'SAVE'}</span>
            </button>
          </div>
        </div>

        {/* Tab Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {activeTab === 'design' ? (
            <>
              {/* Presets Strip */}
              <div>
                <label className="text-[11px] font-racing font-bold tracking-wider text-gray-400 uppercase block mb-2">
                  Livery Inspirations
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto p-1 bg-black/30 rounded-xl border border-white/5">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className={`p-2 rounded-lg text-left border text-xs transition-all ${
                        selectedPresetId === preset.id 
                          ? 'bg-white/10 border-red-500 text-white' 
                          : 'bg-black/20 border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <div className="font-semibold line-clamp-1">{preset.name.split(':')[0]}</div>
                      <div className="text-[10px] text-gray-500 line-clamp-1">{preset.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Component Category Selector */}
              <div>
                <label className="text-[11px] font-racing font-bold tracking-wider text-gray-400 uppercase block mb-2">
                  Component Focus
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {COMPONENT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => { f1Audio.playClick(); setActiveCategory(cat.id); }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                        activeCategory === cat.id 
                          ? 'bg-white/15 text-white border border-white/20 font-bold' 
                          : 'bg-white/5 text-gray-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Controls */}
              {activeCategory === 'chassis' && (
                <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Main Monocoque Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.bodyColor || '#10223d'}
                        onChange={(e) => updateCar({ bodyColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.bodyColor || '#10223d'}
                        onChange={(e) => updateCar({ bodyColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Nose Cone Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.noseColor || carConfig.bodyColor || '#10223d'}
                        onChange={(e) => updateCar({ noseColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.noseColor || carConfig.bodyColor || '#10223d'}
                        onChange={(e) => updateCar({ noseColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Paint Finish</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {['matte', 'gloss', 'metallic', 'carbon'].map((f) => (
                        <button
                          key={f}
                          onClick={() => updateCar({ paintFinish: f })}
                          className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border transition-colors ${
                            carConfig.paintFinish === f 
                              ? 'bg-red-600/30 border-red-500 text-white font-bold' 
                              : 'bg-black/30 border-white/5 text-gray-400 hover:text-white'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeCategory === 'aero' && (
                <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Front Wing Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.frontWingColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ frontWingColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.frontWingColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ frontWingColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Rear Wing Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.rearWingColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ rearWingColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.rearWingColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ rearWingColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Wing Downforce Setup</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['low', 'medium', 'high'].map((angle) => (
                        <button
                          key={angle}
                          onClick={() => updateCar({
                            aeroConfig: { ...carConfig.aeroConfig, wingAngle: angle }
                          })}
                          className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border transition-colors ${
                            carConfig.aeroConfig?.wingAngle === angle 
                              ? 'bg-red-600/30 border-red-500 text-white font-bold' 
                              : 'bg-black/30 border-white/5 text-gray-400 hover:text-white'
                          }`}
                        >
                          {angle} AOA
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeCategory === 'sidepods' && (
                <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Sidepods Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.sidepodsColor || '#0a172a'}
                        onChange={(e) => updateCar({ sidepodsColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.sidepodsColor || '#0a172a'}
                        onChange={(e) => updateCar({ sidepodsColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Halo Safety Ring Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.haloColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ haloColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.haloColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ haloColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Sidepod Aerodynamic Geometry</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['undercut', 'downwash', 'slim'].map((style) => (
                        <button
                          key={style}
                          onClick={() => updateCar({
                            aeroConfig: { ...carConfig.aeroConfig, sidepodStyle: style }
                          })}
                          className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border transition-colors ${
                            carConfig.aeroConfig?.sidepodStyle === style 
                              ? 'bg-red-600/30 border-red-500 text-white font-bold' 
                              : 'bg-black/30 border-white/5 text-gray-400 hover:text-white'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeCategory === 'wheels' && (
                <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Wheel Rims / Aero Cover Tint</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.wheelRimColor || '#fcd800'}
                        onChange={(e) => updateCar({ wheelRimColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.wheelRimColor || '#fcd800'}
                        onChange={(e) => updateCar({ wheelRimColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Brembo Brake Calipers Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={carConfig.brakeColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ brakeColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={carConfig.brakeColor || '#ea1d2d'}
                        onChange={(e) => updateCar({ brakeColor: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeCategory === 'identity' && (
                <div className="space-y-4 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Chassis Name Code</label>
                    <input
                      type="text"
                      value={carConfig.customName || 'APX-2026'}
                      onChange={(e) => updateCar({ customName: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white font-racing font-bold"
                      placeholder="e.g. APX-RB26"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Driver Racing Number</label>
                    <input
                      type="number"
                      min="1"
                      max="99"
                      value={carConfig.driverNumber ?? 1}
                      onChange={(e) => updateCar({ driverNumber: parseInt(e.target.value) || 1 })}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 block mb-1.5">Livery Accent Stripes Style</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {['bull-horns', 'arrows', 'classic-stripes', 'modern-split', 'cyber-lines'].map((s) => (
                        <button
                          key={s}
                          onClick={() => updateCar({ stripeStyle: s })}
                          className={`py-1.5 px-2 rounded-lg text-[10px] capitalize border transition-colors ${
                            carConfig.stripeStyle === s 
                              ? 'bg-red-600/30 border-red-500 text-white font-bold' 
                              : 'bg-black/30 border-white/5 text-gray-400 hover:text-white'
                          }`}
                        >
                          {s.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Engineering Mode Panel */
            <div className="space-y-4 animate-fadeIn">
              <div className="p-3 bg-red-950/20 border border-red-500/30 rounded-xl text-xs text-red-300 space-y-1">
                <div className="font-racing font-bold flex items-center space-x-1.5 text-white">
                  <Info className="w-4 h-4 text-red-400" />
                  <span>AERODYNAMIC DEMO MODEL</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Calculated using local demonstration formulas. Educational estimates for aerodynamic downforce, drag, and chassis balance.
                </p>
              </div>

              <div className="space-y-3 bg-black/20 p-3 rounded-xl border border-white/5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400 font-telemetry">DOWNFORCE (@ 250 KM/H)</span>
                    <span className="font-racing font-bold text-white">{aeroStats.downforceKg} kgf</span>
                  </div>
                  <div className="w-full bg-black/50 h-2 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className="h-full bg-red-500 rounded-full transition-all duration-300" 
                      style={{ width: `${(aeroStats.downforceKg / 1600) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400 font-telemetry">DRAG COEFFICIENT (Cd)</span>
                    <span className="font-racing font-bold text-white">{aeroStats.dragCd} Cd</span>
                  </div>
                  <div className="w-full bg-black/50 h-2 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className="h-full bg-amber-500 rounded-full transition-all duration-300" 
                      style={{ width: `${(aeroStats.dragCd / 1.0) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400 font-telemetry">COOLING EFFICIENCY</span>
                    <span className="font-racing font-bold text-white">{aeroStats.coolingEfficiency}%</span>
                  </div>
                  <div className="w-full bg-black/50 h-2 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className="h-full bg-cyan-500 rounded-full transition-all duration-300" 
                      style={{ width: `${aeroStats.coolingEfficiency}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400 font-telemetry">HIGH-SPEED STABILITY</span>
                    <span className="font-racing font-bold text-white">{aeroStats.stabilityRating}/100</span>
                  </div>
                  <div className="w-full bg-black/50 h-2 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                      style={{ width: `${aeroStats.stabilityRating}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Cornering Balance:</span>
                    <span className="font-semibold text-gray-200">{aeroStats.corneringBalance}% Front</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tire Wear Model:</span>
                    <span className="font-semibold text-red-400">{aeroStats.tyreDegradationFactor}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Utility Bar: JSON Export & Import */}
        <div className="p-3 border-t border-white/10 bg-black/40 flex items-center justify-between text-xs">
          <button
            onClick={handleExportJson}
            className="flex items-center space-x-1.5 text-gray-400 hover:text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <label className="flex items-center space-x-1.5 text-gray-400 hover:text-white cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
