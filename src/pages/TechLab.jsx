import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Wind,
  CircleDot,
  Ruler,
  Gauge,
  Compass,
  Info,
  CheckCircle2,
  BookOpen,
  ArrowUpRight
} from 'lucide-react';
import {
  TECH_CATEGORIES,
  TECHNICAL_SOURCES,
  getTechCategoryById
} from '../data/f1TechnicalSpecs';
import { TEAM_CAR_CATALOG, getTeamCarById } from '../data/teamCars';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { TeamEmblem } from '../components/ui/TeamEmblem';
import {
  PowerUnitDiagram,
  AeroFlowDiagram,
  TyreCompoundDiagram,
  DimensionsBlueprintDiagram,
  DrivetrainBrakingDiagram
} from '../components/ui/TechnicalDiagrams';

const CATEGORY_ICONS = {
  'power-unit': Cpu,
  aerodynamics: Wind,
  tyres: CircleDot,
  dimensions: Ruler,
  'brakes-transmission': Gauge
};

function statusVariant(status) {
  if (status === 'Confirmed Spec') return 'cyan';
  if (status === 'Regulation Limit') return 'amber';
  if (status === 'Approximate Reference') return 'red';
  return 'neutral';
}

export default function TechLab({ onInspectComponent, onOpenAeroLab }) {
  const [activeCategoryId, setActiveCategoryId] = useState('power-unit');
  const [selectedTeamId, setSelectedTeamId] = useState('mercedes');
  const [selectedItemId, setSelectedItemId] = useState('ice');
  const [selectedCompoundId, setSelectedCompoundId] = useState('soft');

  const category = getTechCategoryById(activeCategoryId);
  const selectedTeam = getTeamCarById(selectedTeamId) || TEAM_CAR_CATALOG[0];

  useEffect(() => {
    if (category.subsystems?.length) {
      setSelectedItemId(category.subsystems[0].id);
    }
    if (category.compounds?.length) {
      setSelectedCompoundId(category.compounds[0].id);
    }
  }, [activeCategoryId, category]);

  const activeSubsystem =
    category.subsystems?.find((s) => s.id === selectedItemId) || category.subsystems?.[0] || null;
  const activeCompound =
    category.compounds?.find((c) => c.id === selectedCompoundId) || category.compounds?.[0] || null;

  const handleCategoryChange = (catId) => {
    f1Audio.playClick();
    setActiveCategoryId(catId);
  };

  const handleExplorerJump = (componentId) => {
    f1Audio.playGearShift();
    if (onInspectComponent) {
      onInspectComponent(componentId);
    }
  };

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="W14 &amp; FIA Technical Architecture"
        icon={Cpu}
        title="F1 TECHNOLOGY LAB"
        subtitle="Explore the engineering behind Formula 1 performance."
        actions={
          category.explorerLinks?.[0] && (
            <Button
              variant="cyan"
              size="sm"
              onClick={() => handleExplorerJump(category.explorerLinks[0].componentId)}
            >
              <Compass size={14} />
              <span>Inspect {category.explorerLinks[0].label} in 3D</span>
              <ArrowUpRight size={13} />
            </Button>
          )
        }
      />

      {/* Team Selector & Engine Supplier Context (Reuses Phase 8 TEAM_CAR_CATALOG) */}
      <Card padding="sm" className="apx-tech-team-bar">
        <div className="apx-tech-team-top">
          <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
            <span className="apx-eyebrow" style={{ margin: 0 }}>Team Reference</span>
            <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
              {TEAM_CAR_CATALOG.map((team) => {
                const isSelected = team.id === selectedTeam.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedTeamId(team.id);
                    }}
                    className={`apx-tech-team-pill ${isSelected ? 'is-active' : ''}`.trim()}
                    style={{ '--team-accent': team.secondaryColor }}
                  >
                    <TeamEmblem team={team} size={22} />
                    <span>{team.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="apx-tech-team-supplier">
            <Badge variant={selectedTeam.isConceptLivery ? 'amber' : 'cyan'}>
              {selectedTeam.isConceptLivery ? 'Concept Livery Reference' : 'W14 Reference'}
            </Badge>
            <span className="font-mono" style={{ fontSize: '0.74rem', color: '#e2e8f0' }}>
              Engine Supplier: <strong style={{ color: 'var(--accent-cyan)' }}>{selectedTeam.engineSupplier}</strong>
            </span>
          </div>
        </div>

        <div className="apx-tech-disclaimer">
          <Info size={13} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
          <span>
            Active Constructor: <strong>{selectedTeam.name}</strong> ({selectedTeam.engineSupplier} Power Unit). General specifications below reflect W14 / 2023-era FIA regulations and verified public reference rules rather than team-specific confidential telemetry.
          </span>
        </div>
      </Card>

      {/* Engineering Category Navigation */}
      <div className="apx-tech-cats" role="tablist" aria-label="F1 technical categories">
        {TECH_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id] || Cpu;
          const isActive = cat.id === activeCategoryId;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCategoryChange(cat.id)}
              className={`apx-tech-cat-btn ${isActive ? 'is-active' : ''}`.trim()}
            >
              <div className="apx-between" style={{ width: '100%', gap: '6px' }}>
                <Icon size={16} style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                <span className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>
                  {cat.code}
                </span>
              </div>
              <div className="font-racing" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                {cat.shortTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Category Overview & 4 Key Metric Cards */}
      <Card className="apx-stack-md">
        <div className="apx-between" style={{ flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
              <Badge variant="cyan">{category.code}</Badge>
              <span className="apx-eyebrow" style={{ margin: 0 }}>{category.eraLabel}</span>
            </div>
            <h2 className="font-racing" style={{ fontSize: '1.15rem', margin: 0, color: '#fff' }}>
              {category.title}
            </h2>
            <p className="apx-muted" style={{ marginTop: '4px', fontSize: '0.84rem' }}>
              {category.summary}
            </p>
          </div>

          {category.explorerLinks?.length > 0 && (
            <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap' }}>
              {activeCategoryId === 'aerodynamics' && onOpenAeroLab && (
                <Button
                  size="sm"
                  variant="cyan"
                  onClick={() => {
                    f1Audio.playGearShift();
                    onOpenAeroLab();
                  }}
                >
                  <Wind size={13} />
                  <span>Open Aero Lab</span>
                  <ArrowUpRight size={13} />
                </Button>
              )}
              {category.explorerLinks.map((link) => (
                <Button
                  key={link.componentId}
                  size="sm"
                  variant="secondary"
                  onClick={() => handleExplorerJump(link.componentId)}
                >
                  <Compass size={13} style={{ color: 'var(--accent-cyan)' }} />
                  <span>3D: {link.label}</span>
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="apx-grid apx-grid--4">
          {category.metrics.map((metric) => (
            <div key={metric.label} className="apx-inset apx-stack-sm">
              <div className="apx-between" style={{ gap: '6px' }}>
                <span className="apx-metric-label">{metric.label}</span>
                <Badge variant={statusVariant(metric.status)}>{metric.status}</Badge>
              </div>
              <div className="font-racing" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#fff' }}>
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Main Interactive Engineering Workbench */}
      {activeCategoryId === 'tyres' ? (
        <div className="apx-tech-split">
          <div className="apx-stack-md">
            <Card className="apx-stack-md">
              <div className="apx-between">
                <span className="apx-eyebrow">Pirelli 18-Inch Compound Selector</span>
                <Badge variant="neutral">Select Compound</Badge>
              </div>

              <div className="apx-tyre-grid">
                {category.compounds.map((comp) => {
                  const isSelected = activeCompound?.id === comp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => {
                        f1Audio.playClick();
                        setSelectedCompoundId(comp.id);
                      }}
                      className={`apx-tyre-card ${isSelected ? 'is-active' : ''}`.trim()}
                      style={{ '--tyre-color': comp.color }}
                    >
                      <span className="apx-tyre-ring" style={{ borderColor: comp.color }} />
                      <span className="font-racing" style={{ fontSize: '0.76rem', color: '#fff', fontWeight: 700 }}>
                        {comp.badgeText}
                      </span>
                      <span className="apx-muted" style={{ fontSize: '0.68rem' }}>
                        {comp.type}
                      </span>
                    </button>
                  );
                })}
              </div>

              <TyreCompoundDiagram compound={activeCompound} />
            </Card>

            <div className="apx-grid apx-grid--2">
              {category.factors.map((factor) => (
                <Card key={factor.title} padding="sm" className="apx-stack-sm">
                  <div className="apx-between">
                    <span className="font-racing" style={{ fontSize: '0.84rem', color: '#fff' }}>
                      {factor.title}
                    </span>
                    <Badge variant={statusVariant(factor.status)}>{factor.status}</Badge>
                  </div>
                  <p className="apx-muted" style={{ fontSize: '0.79rem', lineHeight: 1.5, margin: 0 }}>
                    {factor.text}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          {/* Selected Tyre Details Panel */}
          <Card className="apx-stack-md apx-tech-detail">
            {activeCompound && (
              <>
                <div className="apx-between" style={{ gap: '8px' }}>
                  <div className="apx-row" style={{ gap: '8px' }}>
                    <span
                      className="apx-tyre-ring apx-tyre-ring--sm"
                      style={{ borderColor: activeCompound.color }}
                    />
                    <h3 className="font-racing" style={{ fontSize: '1rem', margin: 0, color: '#fff' }}>
                      {activeCompound.name}
                    </h3>
                  </div>
                  <Badge variant="neutral">Engineering Concept</Badge>
                </div>

                <p style={{ fontSize: '0.83rem', lineHeight: 1.55, color: 'var(--text-primary)', margin: 0 }}>
                  {activeCompound.description}
                </p>

                <div className="apx-stack-sm">
                  <div className="apx-inset">
                    <div className="apx-label">Thermal Warm-Up Profile</div>
                    <div className="font-mono" style={{ fontSize: '0.8rem', color: '#fff' }}>
                      {activeCompound.warmUp}
                    </div>
                  </div>
                  <div className="apx-inset">
                    <div className="apx-label">Degradation Behavior</div>
                    <div className="font-mono" style={{ fontSize: '0.8rem', color: '#fff' }}>
                      {activeCompound.degradation}
                    </div>
                  </div>
                </div>

                <div className="apx-stack-sm">
                  <div className="apx-label">Key Operating Characteristics</div>
                  {activeCompound.traits.map((trait) => (
                    <div key={trait} className="apx-row" style={{ gap: '8px', alignItems: 'flex-start' }}>
                      <CheckCircle2 size={14} style={{ color: activeCompound.color, marginTop: 2, flexShrink: 0 }} />
                      <span className="apx-muted" style={{ fontSize: '0.79rem', lineHeight: 1.4 }}>
                        {trait}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>
      ) : activeCategoryId === 'dimensions' ? (
        <div className="apx-tech-split">
          <Card className="apx-stack-md">
            <div className="apx-between">
              <span className="apx-eyebrow">Regulatory Envelope CAD Reference</span>
              <Badge variant="amber">W14 / 2023 Rules</Badge>
            </div>

            <DimensionsBlueprintDiagram />

            <div className="apx-tech-spec-table">
              {category.specRows.map((row) => (
                <div key={row.parameter} className="apx-tech-spec-row">
                  <div className="apx-tech-spec-row__head">
                    <span className="font-racing" style={{ fontSize: '0.82rem', color: '#fff' }}>
                      {row.parameter}
                    </span>
                    <div className="apx-row" style={{ gap: '8px' }}>
                      <span className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                        {row.value}
                      </span>
                      <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
                    </div>
                  </div>
                  <p className="apx-muted" style={{ margin: 0, fontSize: '0.76rem', lineHeight: 1.45 }}>
                    {row.notes}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="apx-stack-md apx-tech-detail">
            <div className="apx-row" style={{ gap: '8px' }}>
              <Info size={16} style={{ color: 'var(--accent-cyan)' }} />
              <h3 className="font-racing" style={{ fontSize: '0.96rem', margin: 0, color: '#fff' }}>
                Data Classification &amp; Scope
              </h3>
            </div>
            <p className="apx-muted" style={{ fontSize: '0.81rem', lineHeight: 1.55, margin: 0 }}>
              Formula 1 constructors keep exact chassis dimensions—such as individual wheelbase length and internal weight distribution—proprietary. All figures shown here are strictly limited to FIA technical regulation limits and publicly documented W14 hardware specs.
            </p>
            <div className="apx-stack-sm">
              <div className="apx-inset">
                <Badge variant="amber">Regulation Limit</Badge>
                <p className="apx-muted" style={{ margin: '6px 0 0', fontSize: '0.75rem' }}>
                  Maximum or minimum thresholds enforced uniformly under the FIA 2023 F1 Technical Regulations.
                </p>
              </div>
              <div className="apx-inset">
                <Badge variant="cyan">Confirmed Spec</Badge>
                <p className="apx-muted" style={{ margin: '6px 0 0', fontSize: '0.75rem' }}>
                  Publicly confirmed standard hardware fitted to W14-era Formula 1 cars.
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExplorerJump('noseChassis')}
            >
              <Compass size={14} style={{ color: 'var(--accent-cyan)' }} />
              <span>Explore Nose &amp; Survival Cell in 3D</span>
            </Button>
          </Card>
        </div>
      ) : (
        <div className="apx-tech-split">
          {/* Interactive Diagram + Subsystem Selector Grid */}
          <div className="apx-stack-md">
            <Card className="apx-stack-md">
              <div className="apx-between">
                <span className="apx-eyebrow">Interactive Schematic</span>
                <Badge variant="cyan">Click Node to Inspect</Badge>
              </div>

              {activeCategoryId === 'power-unit' && (
                <PowerUnitDiagram activeId={selectedItemId} onSelect={(id) => { f1Audio.playClick(); setSelectedItemId(id); }} />
              )}
              {activeCategoryId === 'aerodynamics' && (
                <AeroFlowDiagram activeId={selectedItemId} onSelect={(id) => { f1Audio.playClick(); setSelectedItemId(id); }} />
              )}
              {activeCategoryId === 'brakes-transmission' && (
                <DrivetrainBrakingDiagram activeId={selectedItemId} onSelect={(id) => { f1Audio.playClick(); setSelectedItemId(id); }} />
              )}

              <div className="apx-tech-sub-grid">
                {category.subsystems.map((sub) => {
                  const isSelected = activeSubsystem?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        f1Audio.playClick();
                        setSelectedItemId(sub.id);
                      }}
                      className={`apx-tech-sub-btn ${isSelected ? 'is-active' : ''}`.trim()}
                    >
                      <span className="font-mono" style={{ fontSize: '0.64rem', color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                        {sub.tag}
                      </span>
                      <span className="font-racing apx-clamp-1" style={{ fontSize: '0.77rem', color: '#fff' }}>
                        {sub.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Selected Subsystem Details Panel */}
          <Card className="apx-stack-md apx-tech-detail">
            {activeSubsystem && (
              <>
                <div className="apx-between" style={{ alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <div className="apx-row" style={{ gap: '6px', marginBottom: '4px' }}>
                      <Badge variant="cyan">{activeSubsystem.tag}</Badge>
                      <Badge variant={statusVariant(activeSubsystem.status)}>
                        {activeSubsystem.status}
                      </Badge>
                    </div>
                    <h3 className="font-racing" style={{ fontSize: '1rem', margin: 0, color: '#fff' }}>
                      {activeSubsystem.name}
                    </h3>
                  </div>
                </div>

                <div>
                  <div className="apx-label" style={{ color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                    Primary Function
                  </div>
                  <p style={{ margin: 0, fontSize: '0.83rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                    {activeSubsystem.role}
                  </p>
                </div>

                <div>
                  <div className="apx-label" style={{ marginBottom: '4px' }}>
                    Technical Breakdown
                  </div>
                  <p className="apx-muted" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.55 }}>
                    {activeSubsystem.detail}
                  </p>
                </div>

                <div className="apx-stack-sm">
                  <div className="apx-label">Key Engineering Takeaways</div>
                  {activeSubsystem.facts.map((fact) => (
                    <div key={fact} className="apx-row" style={{ gap: '8px', alignItems: 'flex-start' }}>
                      <CheckCircle2 size={14} style={{ color: 'var(--accent-cyan)', marginTop: 2, flexShrink: 0 }} />
                      <span className="apx-muted" style={{ fontSize: '0.78rem', lineHeight: 1.4 }}>
                        {fact}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Concise Reference & Attribution Footer */}
      <Card padding="sm">
        <div className="apx-row" style={{ gap: '8px', marginBottom: '6px' }}>
          <BookOpen size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span className="apx-label" style={{ margin: 0 }}>Technical Specification Sources</span>
        </div>
        <div className="apx-row" style={{ gap: '14px', flexWrap: 'wrap' }}>
          {TECHNICAL_SOURCES.map((src) => (
            <span key={src} className="apx-muted" style={{ fontSize: '0.73rem' }}>
              • {src}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
