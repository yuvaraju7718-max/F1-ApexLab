import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Save,
  Download,
  Upload,
  Undo,
  Redo,
  Check,
  Info,
  Car,
  Compass,
  Sliders,
  X,
  ChevronRight,
  Crosshair,
  Shield,
  Cpu
} from 'lucide-react';
import CarViewer from '../components/CarViewer';
import { ComponentDiagram } from '../components/ui/ComponentDiagram';
import { TeamEmblem } from '../components/ui/TeamEmblem';
import { F1_CAR_COMPONENTS, getCarComponentById } from '../data/carComponents';
import {
  TEAM_CAR_CATALOG,
  getTeamCarById,
  inferTeamIdFromConfig,
  buildCarConfigForTeam
} from '../data/teamCars';
import { DESIGN_PRESETS } from '../data/designPresets';
import { storageService } from '../services/storageService';
import { evaluateAchievements } from '../services/achievementService';
import { f1Audio } from '../utils/audio';
import confetti from 'canvas-confetti';
import { PageHeader } from '../components/ui/PageHeader';
import { Button, IconButton } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { Input, ColorField } from '../components/ui/FormControls';

const COMPONENT_CATEGORIES = [
  { id: 'chassis', label: 'Body & Monocoque' },
  { id: 'aero', label: 'Wings & Aero Angle' },
  { id: 'sidepods', label: 'Sidepods & Halo' },
  { id: 'wheels', label: 'Wheels & Tires' },
  { id: 'identity', label: 'Driver & Decals' },
  { id: 'engineering', label: 'Aero Telemetry' }
];

export default function CarStudio({ initialPreset = null, initialExplorerTarget = null }) {
  const [presets] = useState(DESIGN_PRESETS);
  const [selectedTeamId, setSelectedTeamId] = useState(() =>
    initialPreset ? inferTeamIdFromConfig(initialPreset) : 'mercedes'
  );
  const [selectedPresetId, setSelectedPresetId] = useState(
    initialPreset?.presetId || initialPreset?.id || 'mercedes'
  );
  const [modelMode, setModelMode] = useState(() => initialPreset?.modelMode || 'mercedes-w14');

  const [carConfig, setCarConfig] = useState(() => {
    if (initialPreset) return { ...initialPreset };
    const defaultTeam = getTeamCarById('mercedes') || TEAM_CAR_CATALOG[0];
    return buildCarConfigForTeam(defaultTeam);
  });

  const [activeCategory, setActiveCategory] = useState('chassis');
  const [studioMode, setStudioMode] = useState('customize');
  const [selectedComponentId, setSelectedComponentId] = useState(null);
  const [resetViewToken, setResetViewToken] = useState(0);
  const [history, setHistory] = useState([carConfig]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isFavorite] = useState(false);

  const selectedTeam = getTeamCarById(selectedTeamId) || TEAM_CAR_CATALOG[0];
  const activeModelUrl = selectedTeam?.modelSpec?.modelPath || '/models/car/mercedes-w14.glb';
  const selectedComponent = getCarComponentById(selectedComponentId);
  const exploreMode = studioMode === 'explore';

  useEffect(() => {
    if (!exploreMode) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && selectedComponentId) {
        setSelectedComponentId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exploreMode, selectedComponentId]);

  useEffect(() => {
    if (!initialExplorerTarget) return;
    if (initialExplorerTarget.studioMode) {
      setStudioMode(initialExplorerTarget.studioMode);
    }
    if (initialExplorerTarget.componentId) {
      setStudioMode('explore');
      setSelectedComponentId(initialExplorerTarget.componentId);
    }
    if (initialExplorerTarget.focusSection === 'team-garage') {
      const el = document.getElementById('apx-team-garage');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [initialExplorerTarget]);

  const handleResetExplorerView = () => {
    f1Audio.playClick();
    setSelectedComponentId(null);
    setResetViewToken((prev) => prev + 1);
  };

  useEffect(() => {
    if (initialPreset) {
      const resolvedTeamId = inferTeamIdFromConfig(initialPreset);
      const resolvedTeam = getTeamCarById(resolvedTeamId);
      setSelectedTeamId(resolvedTeamId);
      setCarConfig({
        ...initialPreset,
        teamId: initialPreset.teamId || resolvedTeamId,
        teamName: initialPreset.teamName || resolvedTeam?.shortName,
        isConceptLivery:
          typeof initialPreset.isConceptLivery === 'boolean'
            ? initialPreset.isConceptLivery
            : resolvedTeam?.isConceptLivery ?? false
      });
      setSelectedPresetId(initialPreset.presetId || initialPreset.id || resolvedTeamId);
      if (initialPreset.modelMode) {
        setModelMode(initialPreset.modelMode);
      }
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
      setSelectedTeamId(inferTeamIdFromConfig(prev));
      setSelectedPresetId(prev.presetId || inferTeamIdFromConfig(prev));
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      f1Audio.playClick();
      const next = history[historyIndex + 1];
      setCarConfig(next);
      setSelectedTeamId(inferTeamIdFromConfig(next));
      setSelectedPresetId(next.presetId || inferTeamIdFromConfig(next));
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleSelectTeam = (team) => {
    if (!team) return;
    f1Audio.playGearShift();
    setSelectedTeamId(team.id);
    setSelectedPresetId(team.id);
    const nextConfig = {
      ...buildCarConfigForTeam(team, carConfig),
      id: `car_${Date.now()}`
    };
    updateCar(nextConfig);
  };

  const applyPreset = (preset) => {
    f1Audio.playGearShift();
    setSelectedPresetId(preset.id);
    const matchingTeam = getTeamCarById(preset.id);
    if (matchingTeam) {
      setSelectedTeamId(matchingTeam.id);
    }
    updateCar({
      ...preset,
      presetId: preset.id,
      teamId: matchingTeam ? matchingTeam.id : selectedTeamId,
      teamName: matchingTeam ? matchingTeam.shortName : selectedTeam?.shortName,
      isConceptLivery: matchingTeam
        ? matchingTeam.isConceptLivery
        : preset.id !== 'mercedes',
      conceptLabel: matchingTeam
        ? matchingTeam.conceptLabel
        : 'W14-based Concept Livery',
      name: `${preset.name} (Custom)`,
      id: `car_${Date.now()}`
    });
  };

  const handleSave = () => {
    f1Audio.playClick();
    storageService.saveCar({
      ...carConfig,
      modelMode,
      teamId: carConfig.teamId || selectedTeam.id,
      teamName: carConfig.teamName || selectedTeam.shortName,
      isConceptLivery:
        typeof carConfig.isConceptLivery === 'boolean'
          ? carConfig.isConceptLivery
          : selectedTeam.isConceptLivery,
      conceptLabel: carConfig.conceptLabel || selectedTeam.conceptLabel,
      teamModelPath: carConfig.teamModelPath || activeModelUrl,
      name: carConfig.name || `${carConfig.customName || selectedTeam.shortName} Aero Spec`,
      isFavorite
    });

    evaluateAchievements();

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#e10600', '#00d2be', '#f59e0b']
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
      } catch {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const calculateEngineeringAttributes = () => {
    const wing = carConfig.aeroConfig?.wingAngle || 'medium';
    const sidepod = carConfig.aeroConfig?.sidepodStyle || 'undercut';
    const floor = carConfig.aeroConfig?.floorVenturi || 'ground-effect-max';

    const downforceKg = wing === 'high' ? 1480 : wing === 'low' ? 1040 : 1260;
    const dragCd = wing === 'high' ? 0.78 : wing === 'low' ? 0.59 : 0.68;
    const coolingEfficiency = sidepod === 'undercut' ? 94 : sidepod === 'slim' ? 86 : 98;
    const stabilityRating = wing === 'high' ? 95 : wing === 'low' ? 82 : 89;
    const corneringBalance = floor === 'ground-effect-max' ? 51.5 : 49.0;
    const tyreDegradationFactor =
      wing === 'high' ? 'Low Thermal Sliding' : wing === 'low' ? 'Moderate High-Speed Wear' : 'Balanced Wear';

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
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Interactive 3D Aerodynamics Studio"
        icon={Car}
        title="CAR STUDIO"
        subtitle="Configure ground-effect aerodynamic surfaces, liveries, and materials in real-time 3D."
        actions={
          <>
            <div className="apx-segmented">
              <IconButton
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                title="Undo change"
                aria-label="Undo change"
              >
                <Undo size={16} />
              </IconButton>
              <IconButton
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                title="Redo change"
                aria-label="Redo change"
              >
                <Redo size={16} />
              </IconButton>
              <IconButton
                onClick={() => {
                  f1Audio.playClick();
                  updateCar(buildCarConfigForTeam(selectedTeam, { id: carConfig.id }));
                }}
                title="Reset configuration to selected team defaults"
                aria-label="Reset configuration"
              >
                <RotateCcw size={16} />
              </IconButton>
            </div>

            <Button variant="secondary" size="sm" onClick={handleExportJson} title="Export JSON Configuration">
              <Download size={14} />
              <span>Export</span>
            </Button>

            <label className="apx-btn apx-btn--secondary apx-btn--sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              <span>Import</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJson}
                className="apx-file-input-hidden"
              />
            </label>

            <Button variant="primary" onClick={handleSave}>
              {saveSuccess ? <Check size={15} /> : <Save size={15} />}
              <span>{saveSuccess ? 'Saved to Garage' : 'Save Build'}</span>
            </Button>
          </>
        }
      />

      {/* Team Garage Selector & Selected Team Information Panel */}
      <Card id="apx-team-garage" className="apx-team-garage" padding="sm">
        <div className="apx-between" style={{ gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
          <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <Shield size={15} style={{ color: 'var(--accent-cyan)' }} />
            <span className="apx-eyebrow" style={{ margin: 0 }}>Team Garage</span>
            <Badge variant={selectedTeam.isConceptLivery ? 'amber' : 'cyan'}>
              {selectedTeam.isConceptLivery ? 'Concept Team Livery' : 'W14 Base Model'}
            </Badge>
          </div>
          <span className="apx-muted" style={{ fontSize: '0.73rem' }}>
            {selectedTeam.isConceptLivery
              ? 'W14-based Concept Livery — applied live onto Mercedes W14 chassis geometry'
              : 'Factory Mercedes F1 W14 3D geometry & livery configuration'}
          </span>
        </div>

        <div className="apx-team-grid" role="radiogroup" aria-label="Select F1 constructor team">
          {TEAM_CAR_CATALOG.map((team) => {
            const isSelected = selectedTeam.id === team.id;
            return (
              <button
                key={team.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectTeam(team)}
                className={`apx-team-card ${isSelected ? 'is-selected' : ''}`.trim()}
                style={{ '--team-accent': team.secondaryColor }}
              >
                <div className="apx-team-card__top">
                  <TeamEmblem team={team} size={30} />
                  <div className="apx-team-card__palette">
                    <span className="apx-swatch-dot" style={{ background: team.primaryColor }} />
                    <span className="apx-swatch-dot" style={{ background: team.secondaryColor }} />
                    <span className="apx-swatch-dot" style={{ background: team.accentColor }} />
                  </div>
                </div>
                <div className="apx-team-card__name apx-clamp-1">{team.shortName}</div>
                <div className="apx-team-card__sub apx-clamp-1">
                  {team.isConceptLivery ? 'W14 Concept' : 'W14 Base'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="apx-team-brief">
          <div className="apx-team-brief__id">
            <TeamEmblem team={selectedTeam} size={38} />
            <div style={{ minWidth: 0 }}>
              <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
                <span className="font-racing" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                  {selectedTeam.name}
                </span>
                <Badge variant={selectedTeam.isConceptLivery ? 'amber' : 'cyan'}>
                  {selectedTeam.conceptLabel}
                </Badge>
              </div>
              <div className="apx-team-brief__meta">
                <span className="apx-row" style={{ gap: '4px' }}>
                  <Cpu size={12} style={{ color: 'var(--accent-cyan)' }} />
                  <span>Power Unit: <strong style={{ color: '#e2e8f0' }}>{selectedTeam.engineSupplier}</strong></span>
                </span>
                <span>•</span>
                <span>Base: {selectedTeam.base}</span>
              </div>
            </div>
          </div>

          <p className="apx-team-brief__desc">{selectedTeam.description}</p>

          <div className="apx-team-brief__colors">
            <span className="apx-label" style={{ margin: 0, fontSize: '0.62rem' }}>Team Palette</span>
            <div className="apx-row" style={{ gap: '6px' }}>
              <span className="apx-swatch-dot" title={`Primary: ${selectedTeam.primaryColor}`} style={{ background: selectedTeam.primaryColor }} />
              <span className="apx-swatch-dot" title={`Secondary: ${selectedTeam.secondaryColor}`} style={{ background: selectedTeam.secondaryColor }} />
              <span className="apx-swatch-dot" title={`Accent: ${selectedTeam.accentColor}`} style={{ background: selectedTeam.accentColor }} />
            </div>
          </div>
        </div>
      </Card>

      {/* 3D Chassis Mode & Studio Mode Toolbar */}
      <div className="apx-between" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div className="apx-row" style={{ gap: '16px', flexWrap: 'wrap' }}>
          <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <span className="apx-label" style={{ margin: 0 }}>Studio Mode:</span>
            <div className="apx-segmented" role="group" aria-label="Select studio mode">
              <Button
                size="sm"
                variant={!exploreMode ? 'primary' : 'ghost'}
                onClick={() => {
                  f1Audio.playClick();
                  setStudioMode('customize');
                }}
              >
                <Sliders size={13} />
                <span>Livery Studio</span>
              </Button>
              <Button
                size="sm"
                variant={exploreMode ? 'cyan' : 'ghost'}
                onClick={() => {
                  f1Audio.playClick();
                  setStudioMode('explore');
                }}
              >
                <Compass size={13} />
                <span>Explore Components</span>
              </Button>
            </div>
          </div>

          <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <span className="apx-label" style={{ margin: 0 }}>3D Chassis Model:</span>
            <div className="apx-segmented" role="group" aria-label="Select 3D car model">
              <Button
                size="sm"
                variant={modelMode === 'mercedes-w14' ? 'primary' : 'ghost'}
                onClick={() => {
                  f1Audio.playClick();
                  setModelMode('mercedes-w14');
                }}
              >
                Mercedes W14
              </Button>
              <Button
                size="sm"
                variant={modelMode === 'procedural' ? 'cyan' : 'ghost'}
                onClick={() => {
                  f1Audio.playClick();
                  setModelMode('procedural');
                }}
              >
                Procedural F1
              </Button>
            </div>
          </div>
        </div>
        <span className="apx-muted" style={{ fontSize: '0.75rem' }}>
          {exploreMode
            ? 'Click any component directly on the 3D chassis or select from the index'
            : modelMode === 'mercedes-w14'
            ? 'Realistic GLB with independent 4-wheel spin & split body/suspension materials'
            : 'Experimental procedural geometry with live wing angle & sidepod morphing'}
        </span>
      </div>

      {/* Main 3D Viewport (Standalone or 3-Column Engineering Explorer) */}
      {exploreMode ? (
        <div className="apx-explorer-layout">
          {/* Left Panel: Component Navigation Index */}
          <Card className="apx-explorer-nav" padding="sm">
            <div className="apx-between" style={{ gap: '8px', marginBottom: '6px' }}>
              <span className="apx-eyebrow">Components</span>
              <Badge variant={selectedComponent ? 'cyan' : 'neutral'}>
                {selectedComponent ? selectedComponent.code : `${F1_CAR_COMPONENTS.length} PARTS`}
              </Badge>
            </div>
            <p className="apx-muted" style={{ fontSize: '0.75rem', marginBottom: '10px', lineHeight: 1.4 }}>
              Select a car component to explore, or click directly on the 3D model.
            </p>

            <div className="apx-explorer-list" role="listbox" aria-label="F1 car components">
              {F1_CAR_COMPONENTS.map((comp) => {
                const isSelected = selectedComponentId === comp.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`apx-comp-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedComponentId(isSelected ? null : comp.id);
                    }}
                  >
                    <span className="apx-comp-code">{comp.code}</span>
                    <span className="apx-comp-meta">
                      <span className="apx-comp-name">{comp.name}</span>
                      <span className="apx-comp-cat">{comp.category}</span>
                    </span>
                    <ChevronRight size={14} className="apx-comp-chevron" />
                  </button>
                );
              })}
            </div>

            <div className="apx-row" style={{ gap: '8px', marginTop: '10px' }}>
              <Button
                size="sm"
                variant="secondary"
                disabled={!selectedComponentId}
                onClick={() => {
                  f1Audio.playClick();
                  setSelectedComponentId(null);
                }}
                style={{ flex: 1 }}
              >
                <X size={13} />
                <span>Deselect</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleResetExplorerView}
                style={{ flex: 1 }}
              >
                <RotateCcw size={13} />
                <span>Reset View</span>
              </Button>
            </div>
          </Card>

          {/* Center Stage: Interactive 3D Car Viewer */}
          <div className="apx-stage apx-explorer-stage">
            <CarViewer
              carConfig={carConfig}
              modelMode={modelMode}
              modelUrl={activeModelUrl}
              exploreMode={true}
              selectedComponent={selectedComponentId}
              onSelectComponent={setSelectedComponentId}
              resetViewToken={resetViewToken}
              onModelStatusChange={(status) => {
                if (status === 'fallback') setModelMode('procedural');
              }}
              onExportPng={() => {
                evaluateAchievements();
              }}
            />
          </div>

          {/* Right Panel: Engineering Component Information */}
          <Card className="apx-explorer-info" padding="md">
            {selectedComponent ? (
              <div className="apx-stack" style={{ gap: '12px' }}>
                <div className="apx-between" style={{ alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <div className="apx-row" style={{ gap: '6px', marginBottom: '4px' }}>
                      <Badge variant="cyan">{selectedComponent.code}</Badge>
                      <span className="apx-eyebrow">{selectedComponent.category}</span>
                    </div>
                    <h2 className="font-racing" style={{ fontSize: '1.05rem', margin: 0, color: '#fff' }}>
                      {selectedComponent.name}
                    </h2>
                  </div>
                  <IconButton
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedComponentId(null);
                    }}
                    title="Clear component selection"
                    aria-label="Clear component selection"
                  >
                    <X size={15} />
                  </IconButton>
                </div>

                <ComponentDiagram componentId={selectedComponent.id} />

                <div className="apx-explorer-sections">
                  <div>
                    <div className="apx-label" style={{ marginBottom: '4px', color: 'var(--accent-cyan)' }}>
                      Main Purpose
                    </div>
                    <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                      {selectedComponent.purpose}
                    </p>
                  </div>

                  <div>
                    <div className="apx-label" style={{ marginBottom: '4px' }}>
                      How It Works
                    </div>
                    <p className="apx-muted" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.5 }}>
                      {selectedComponent.howItWorks}
                    </p>
                  </div>

                  <div>
                    <div className="apx-label" style={{ marginBottom: '4px' }}>
                      Importance in F1 Racing
                    </div>
                    <p className="apx-muted" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.5 }}>
                      {selectedComponent.importance}
                    </p>
                  </div>
                </div>

                <div className="apx-explorer-specs">
                  {selectedComponent.specs.map((spec) => (
                    <div key={spec.label} className="apx-inset" style={{ padding: '8px 10px' }}>
                      <div className="apx-label" style={{ fontSize: '0.62rem', marginBottom: '2px' }}>
                        {spec.label}
                      </div>
                      <div className="font-mono" style={{ fontSize: '0.76rem', color: '#fff', fontWeight: 600 }}>
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="apx-inset" style={{ padding: '9px 11px', borderColor: 'rgba(0, 210, 190, 0.22)' }}>
                  <div className="apx-row" style={{ gap: '6px', marginBottom: '3px' }}>
                    <Info size={13} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                    <span className="apx-label" style={{ margin: 0, fontSize: '0.64rem', color: 'var(--accent-cyan)' }}>
                      3D Mesh Mapping Note
                    </span>
                  </div>
                  <p className="apx-muted" style={{ margin: 0, fontSize: '0.73rem', lineHeight: 1.45 }}>
                    {selectedComponent.modelNote}
                  </p>
                </div>
              </div>
            ) : (
              <div className="apx-explorer-empty">
                <div className="apx-explorer-empty-icon">
                  <Crosshair size={24} style={{ color: 'var(--accent-cyan)' }} />
                </div>
                <h2 className="font-racing" style={{ fontSize: '1rem', margin: 0, color: '#fff' }}>
                  Select a car component to explore
                </h2>
                <p className="apx-muted" style={{ fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>
                  Click directly on any aerodynamic wing, wheel assembly, halo, sidepod, engine cover, or chassis section in the 3D viewport — or pick from the component list on the left.
                </p>

                <div style={{ width: '100%' }}>
                  <ComponentDiagram componentId={null} />
                </div>

                <div style={{ width: '100%' }}>
                  <div className="apx-label" style={{ marginBottom: '6px' }}>Quick Inspection</div>
                  <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {['frontWing', 'halo', 'sidepods', 'rearWing'].map((quickId) => {
                      const comp = getCarComponentById(quickId);
                      if (!comp) return null;
                      return (
                        <Button
                          key={quickId}
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            f1Audio.playClick();
                            setSelectedComponentId(quickId);
                          }}
                        >
                          {comp.name}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <div className="apx-stage">
          <CarViewer
            carConfig={carConfig}
            modelMode={modelMode}
            modelUrl={activeModelUrl}
            exploreMode={false}
            onModelStatusChange={(status) => {
              if (status === 'fallback') setModelMode('procedural');
            }}
            onExportPng={() => {
              evaluateAchievements();
            }}
          />
        </div>
      )}

      {/* Preset Livery Inspirations */}
      <Card className="apx-stack-md">
        <div className="apx-between">
          <div>
            <h2 className="apx-section-title">Livery Inspirations</h2>
            <p className="apx-muted" style={{ marginTop: 2 }}>
              Select any official 2026 fan-inspired concept
            </p>
          </div>
          <span className="font-mono apx-muted">{presets.length} PRESETS</span>
        </div>

        <div className="apx-grid apx-grid--6">
          {presets.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`apx-preset-btn ${isSelected ? 'apx-preset-btn--active' : ''}`.trim()}
              >
                <div className="apx-swatch-row">
                  <span className="apx-swatch-dot" style={{ background: preset.bodyColor }} />
                  <span className="apx-swatch-dot" style={{ background: preset.frontWingColor }} />
                  <span className="apx-swatch-dot" style={{ background: preset.wheelRimColor }} />
                </div>
                <div className="font-racing apx-clamp-1" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                  {preset.name.split(':')[0]}
                </div>
                <div className="apx-muted" style={{ textTransform: 'capitalize', fontSize: '0.68rem' }}>
                  {preset.paintFinish} Finish
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Customization Workspace */}
      <Card className="apx-stack-lg">
        <div className="apx-tabs" role="tablist">
          {COMPONENT_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  f1Audio.playClick();
                  setActiveCategory(cat.id);
                }}
                className={`apx-tab ${isActive ? 'apx-tab--active' : ''}`.trim()}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {activeCategory === 'chassis' && (
          <div className="apx-grid apx-grid--2 apx-fade-in">
            <ColorField
              label="Monocoque Body Color"
              hint={modelMode === 'mercedes-w14' ? 'Main chassis, nose, and engine cover paint.' : 'Main chassis survival cell paint coating.'}
              value={carConfig.bodyColor || '#10223d'}
              onChange={(val) => updateCar({ bodyColor: val })}
            />
            <ColorField
              label="Nose Cone Tip Color"
              hint={modelMode === 'mercedes-w14' ? 'Procedural car only (W14 nose uses Monocoque Body Color).' : 'Crash structure & front impact zone.'}
              value={carConfig.noseColor || carConfig.bodyColor || '#10223d'}
              onChange={(val) => updateCar({ noseColor: val })}
            />
            <ColorField
              label="Accent Trim Stripe Color"
              hint={modelMode === 'mercedes-w14' ? 'Nose & sidepod livery accent line (Material.034).' : 'Secondary livery stripe accent.'}
              value={carConfig.accentColor || '#00d2be'}
              onChange={(val) => updateCar({ accentColor: val })}
            />
            <div className="apx-inset apx-stack-sm">
              <label className="apx-label">Paint Finish Texture</label>
              <div className="apx-choice-grid apx-choice-grid--2">
                {['matte', 'gloss', 'metallic', 'carbon'].map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    onClick={() => updateCar({ paintFinish: finish })}
                    className={`apx-choice-btn ${carConfig.paintFinish === finish ? 'apx-choice-btn--active' : ''}`.trim()}
                  >
                    {finish}
                  </button>
                ))}
              </div>
              <p className="apx-muted">Affects specular reflection and roughness.</p>
            </div>
          </div>
        )}

        {activeCategory === 'aero' && (
          <div className="apx-grid apx-grid--3 apx-fade-in">
            <ColorField
              label="Front Wing Color"
              hint="Front mainplane and cascade flaps."
              value={carConfig.frontWingColor || '#ea1d2d'}
              onChange={(val) => updateCar({ frontWingColor: val })}
            />
            <ColorField
              label="Rear Wing & DRS Flap Color"
              hint="High downforce rear foil and endplates."
              value={carConfig.rearWingColor || '#ea1d2d'}
              onChange={(val) => updateCar({ rearWingColor: val })}
            />
            <div className="apx-inset apx-stack-sm">
              <label className="apx-label">Aerodynamic Downforce Trim</label>
              <div className="apx-choice-grid apx-choice-grid--3">
                {['low', 'medium', 'high'].map((angle) => (
                  <button
                    key={angle}
                    type="button"
                    onClick={() =>
                      updateCar({
                        aeroConfig: { ...carConfig.aeroConfig, wingAngle: angle }
                      })
                    }
                    className={`apx-choice-btn ${carConfig.aeroConfig?.wingAngle === angle ? 'apx-choice-btn--active' : ''}`.trim()}
                  >
                    {angle} AoA
                  </button>
                ))}
              </div>
              <p className="apx-muted">
                {modelMode === 'mercedes-w14'
                  ? 'Updates aero telemetry (geometry morphing applies on Procedural F1).'
                  : 'Adjusts angle-of-attack for low drag or maximum grip.'}
              </p>
            </div>
          </div>
        )}

        {activeCategory === 'sidepods' && (
          <div className="apx-grid apx-grid--3 apx-fade-in">
            <ColorField
              label="Sidepods Radiator Body Color"
              hint={modelMode === 'mercedes-w14' ? 'Uses split Sidepods material (wishbones stay dark).' : 'Sidepod shell surface color.'}
              value={carConfig.sidepodsColor || '#0a172a'}
              onChange={(val) => updateCar({ sidepodsColor: val })}
            />
            <ColorField
              label="Halo Titanium Structure Color"
              value={carConfig.haloColor || '#ea1d2d'}
              onChange={(val) => updateCar({ haloColor: val })}
            />
            <div className="apx-inset apx-stack-sm">
              <label className="apx-label">Sidepod Aerodynamic Architecture</label>
              <div className="apx-choice-grid apx-choice-grid--3">
                {['undercut', 'downwash', 'slim'].map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() =>
                      updateCar({
                        aeroConfig: { ...carConfig.aeroConfig, sidepodStyle: style }
                      })
                    }
                    className={`apx-choice-btn ${carConfig.aeroConfig?.sidepodStyle === style ? 'apx-choice-btn--active' : ''}`.trim()}
                  >
                    {style}
                  </button>
                ))}
              </div>
              {modelMode === 'mercedes-w14' && (
                <p className="apx-muted">Updates cooling telemetry (fixed shell shape on W14 GLB).</p>
              )}
            </div>
          </div>
        )}

        {activeCategory === 'wheels' && (
          <div className="apx-grid apx-grid--3 apx-fade-in">
            <ColorField
              label="Wheel Rim & Aero Cover Tint"
              value={carConfig.wheelRimColor || '#fcd800'}
              onChange={(val) => updateCar({ wheelRimColor: val })}
            />
            <ColorField
              label="Tire Rubber Color"
              hint="Adjusts all 4 tire rubber surfaces cleanly."
              value={carConfig.tireColor || '#121316'}
              onChange={(val) => updateCar({ tireColor: val })}
            />
            <ColorField
              label="Brake Calipers Color"
              hint={modelMode === 'mercedes-w14' ? 'Procedural car only (W14 uses closed wheel covers).' : 'Caliper housing accent.'}
              value={carConfig.brakeColor || '#ea1d2d'}
              onChange={(val) => updateCar({ brakeColor: val })}
            />
          </div>
        )}

        {activeCategory === 'identity' && (
          <div className="apx-grid apx-grid--3 apx-fade-in">
            <div className="apx-inset">
              <Input
                label="Chassis Designation Name"
                type="text"
                value={carConfig.customName || 'APX-2026'}
                onChange={(e) => updateCar({ customName: e.target.value })}
                className="font-racing"
                placeholder="e.g. APX-RB26"
              />
            </div>

            <div className="apx-inset">
              <Input
                label="Driver Racing Number"
                type="number"
                min="1"
                max="99"
                value={carConfig.driverNumber ?? 1}
                onChange={(e) => updateCar({ driverNumber: parseInt(e.target.value, 10) || 1 })}
                className="font-mono"
              />
              {modelMode === 'mercedes-w14' && (
                <p className="apx-muted" style={{ marginTop: 4 }}>Updates telemetry HUD badge (W14 mesh retains baked #44 decals unless decals are hidden).</p>
              )}
            </div>

            {modelMode === 'mercedes-w14' ? (
              <div className="apx-inset apx-stack-sm">
                <label className="apx-label">W14 Sponsor &amp; #44 Decals</label>
                <div className="apx-choice-grid apx-choice-grid--2">
                  <button
                    type="button"
                    onClick={() => updateCar({ showDecals: true })}
                    className={`apx-choice-btn ${carConfig.showDecals !== false ? 'apx-choice-btn--active' : ''}`.trim()}
                  >
                    Show Decals
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCar({ showDecals: false })}
                    className={`apx-choice-btn ${carConfig.showDecals === false ? 'apx-choice-btn--active' : ''}`.trim()}
                  >
                    Hide for Clean Paint
                  </button>
                </div>
                <p className="apx-muted">Hide factory Mercedes/sponsor stickers when applying custom team liveries.</p>
              </div>
            ) : (
              <div className="apx-inset apx-stack-sm">
                <label className="apx-label">Livery Graphic Stripes Pattern</label>
                <div className="apx-choice-grid apx-choice-grid--2">
                  {['bull-horns', 'arrows', 'classic-stripes', 'modern-split'].map((pattern) => (
                    <button
                      key={pattern}
                      type="button"
                      onClick={() => updateCar({ stripeStyle: pattern })}
                      className={`apx-choice-btn ${carConfig.stripeStyle === pattern ? 'apx-choice-btn--active' : ''}`.trim()}
                    >
                      {pattern.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeCategory === 'engineering' && (
          <div className="apx-stack-md apx-fade-in">
            <div className="apx-alert apx-alert--info">
              <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="font-racing" style={{ fontWeight: 700, color: '#fff', fontSize: '0.78rem', marginBottom: 3 }}>
                  EDUCATIONAL AERODYNAMIC ESTIMATION MODEL
                </div>
                These figures are calculated locally based on your front/rear wing AoA, floor venturi, and sidepod undercut choices.
              </div>
            </div>

            <div className="apx-grid apx-grid--4">
              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">Downforce (@ 250 km/h)</div>
                <div className="apx-metric-value">{aeroStats.downforceKg} kgf</div>
                <div className="apx-progress">
                  <div
                    className="apx-progress__fill"
                    style={{ width: `${(aeroStats.downforceKg / 1600) * 100}%`, background: 'var(--accent-red)' }}
                  />
                </div>
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">Drag Coefficient</div>
                <div className="apx-metric-value" style={{ color: '#fbbf24' }}>{aeroStats.dragCd} Cd</div>
                <div className="apx-progress">
                  <div
                    className="apx-progress__fill"
                    style={{ width: `${(aeroStats.dragCd / 1.0) * 100}%`, background: 'var(--accent-amber)' }}
                  />
                </div>
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">Cooling Efficiency</div>
                <div className="apx-metric-value" style={{ color: 'var(--accent-cyan)' }}>{aeroStats.coolingEfficiency}%</div>
                <div className="apx-progress">
                  <div
                    className="apx-progress__fill"
                    style={{ width: `${aeroStats.coolingEfficiency}%`, background: 'var(--accent-cyan)' }}
                  />
                </div>
              </div>

              <div className="apx-inset apx-stack-sm">
                <div className="apx-metric-label">High-Speed Stability</div>
                <div className="apx-metric-value" style={{ color: '#34d399' }}>{aeroStats.stabilityRating}/100</div>
                <div className="apx-progress">
                  <div
                    className="apx-progress__fill"
                    style={{ width: `${aeroStats.stabilityRating}%`, background: 'var(--accent-emerald)' }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
