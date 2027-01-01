import React, { useState } from 'react';
import {
  Calendar,
  Flag,
  AlertTriangle,
  Trophy,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Eye,
  Compass,
  Timer,
  Target,
  Activity,
  Info,
  RotateCcw
} from 'lucide-react';
import {
  WEEKEND_SESSIONS,
  QUALIFYING_STAGES,
  TOP_10_STARTING_GRID,
  RACE_CONTROL_FLAGS,
  RACE_INCIDENT_SCENARIOS,
  F1_POINTS_ALLOCATION,
  FICTIONAL_RACE_CLASSIFICATION
} from '../data/raceWeekendData';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';

const LAB_TABS = [
  { id: 'schedule', label: 'Weekend Hub', icon: Calendar },
  { id: 'qualifying', label: 'Qualifying Sim', icon: Clock },
  { id: 'flags', label: 'Race Control', icon: Flag },
  { id: 'incidents', label: 'Incident Sim', icon: ShieldAlert },
  { id: 'classification', label: 'Classification', icon: Trophy }
];

function FlagSignalVisual({ flag, large = false }) {
  const sizeClass = large ? 'apx-flag-board--lg' : '';

  if (flag.visual === 'double') {
    return (
      <div className={`apx-flag-board apx-flag-board--double ${sizeClass}`.trim()} aria-hidden="true">
        <span style={{ background: flag.primaryColor }} />
        <span style={{ background: flag.primaryColor }} />
      </div>
    );
  }
  if (flag.visual === 'split') {
    return (
      <div className={`apx-flag-board apx-flag-board--bw ${sizeClass}`.trim()} aria-hidden="true" />
    );
  }
  if (flag.visual === 'checkered') {
    return (
      <div className={`apx-flag-board apx-flag-board--checkered ${sizeClass}`.trim()} aria-hidden="true" />
    );
  }
  if (flag.visual === 'board') {
    return (
      <div
        className={`apx-flag-board apx-flag-board--digital ${sizeClass}`.trim()}
        style={{ borderColor: flag.primaryColor, color: flag.primaryColor }}
        aria-hidden="true"
      >
        <span>{flag.id === 'sc' ? 'SC' : 'VSC'}</span>
      </div>
    );
  }
  return (
    <div
      className={`apx-flag-board ${sizeClass}`.trim()}
      style={{ background: flag.primaryColor }}
      aria-hidden="true"
    />
  );
}

export default function RaceWeekendLab({
  onOpenStrategyLab,
  onOpenTrackMind,
  onOpenGridPredict,
  onOpenTelemetryLab
}) {
  const [activeTab, setActiveTab] = useState('schedule');
  const [selectedSessionId, setSelectedSessionId] = useState('quali');
  const [qualiStageId, setQualiStageId] = useState('Q1');
  const [selectedFlagId, setSelectedFlagId] = useState('yellow');
  const [selectedIncidentId, setSelectedIncidentId] = useState('collision');
  const [userResponses, setUserResponses] = useState({});
  const [revealedIds, setRevealedIds] = useState({});

  const selectedSession =
    WEEKEND_SESSIONS.find((s) => s.id === selectedSessionId) || WEEKEND_SESSIONS[0];
  const activeQualiStage =
    QUALIFYING_STAGES.find((q) => q.id === qualiStageId) || QUALIFYING_STAGES[0];
  const selectedFlag =
    RACE_CONTROL_FLAGS.find((f) => f.id === selectedFlagId) || RACE_CONTROL_FLAGS[0];
  const selectedIncident =
    RACE_INCIDENT_SCENARIOS.find((i) => i.id === selectedIncidentId) || RACE_INCIDENT_SCENARIOS[0];

  const chosenOptionId = userResponses[selectedIncident.id] || null;
  const isRevealed = Boolean(revealedIds[selectedIncident.id] || chosenOptionId);
  const resolvedCount = Object.keys(revealedIds).length +
    Object.keys(userResponses).filter((k) => !revealedIds[k]).length;

  const handleSelectOption = (scenarioId, optionId) => {
    f1Audio.playClick();
    setUserResponses((prev) => ({ ...prev, [scenarioId]: optionId }));
  };

  const handleRevealIncident = (scenarioId) => {
    f1Audio.playClick();
    setRevealedIds((prev) => ({ ...prev, [scenarioId]: true }));
  };

  const handleResetIncidents = () => {
    f1Audio.playClick();
    setUserResponses({});
    setRevealedIds({});
  };

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Session Progression, Marshal Signals &amp; Stewards Decisions"
        icon={Flag}
        title="RACE WEEKEND &amp; RACE CONTROL LAB"
        subtitle="Explore Friday-to-Sunday Grand Prix structure, qualifying eliminations, FIA flag signals, and race-control responses."
        actions={
          <>
            {onOpenStrategyLab && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenStrategyLab(); }}>
                <Timer size={14} />
                <span>Strategy Lab</span>
              </Button>
            )}
            {onOpenTrackMind && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenTrackMind(); }}>
                <Compass size={14} />
                <span>TrackMind</span>
              </Button>
            )}
            {onOpenTelemetryLab && (
              <Button variant="ghost" size="sm" onClick={() => { f1Audio.playClick(); onOpenTelemetryLab(); }}>
                <Activity size={14} />
                <span>Telemetry Lab</span>
              </Button>
            )}
            {onOpenGridPredict && (
              <Button variant="cyan" size="sm" onClick={() => { f1Audio.playClick(); onOpenGridPredict(); }}>
                <Target size={14} />
                <span>GridPredict</span>
              </Button>
            )}
          </>
        }
      />

      {/* Simulated Data Disclaimer */}
      <div className="apx-alert apx-alert--info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: '#fff' }}>Illustrative &amp; Simulated Weekend Data:</strong> All qualifying times, driver classifications, incident examples, and Grand Prix results in this module are fictional simulations created for learning Formula 1 race operations—not live F1 timing or real championship results.
        </div>
      </div>

      {/* Top Module Tabs */}
      <div className="apx-tabs" role="tablist" aria-label="Race weekend lab modules">
        {LAB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                f1Audio.playClick();
                setActiveTab(tab.id);
              }}
              className={`apx-tab ${isActive ? 'apx-tab--active' : ''}`.trim()}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: RACE WEEKEND HUB */}
      {activeTab === 'schedule' && (
        <div className="apx-stack-md apx-fade-in">
          <div className="apx-wknd-timeline" role="listbox" aria-label="Formula 1 weekend sessions">
            {WEEKEND_SESSIONS.map((session) => {
              const isSelected = session.id === selectedSession.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    f1Audio.playClick();
                    setSelectedSessionId(session.id);
                  }}
                  className={`apx-wknd-session-card apx-wknd-session-card--${session.tone} ${isSelected ? 'is-selected' : ''}`.trim()}
                >
                  <div className="apx-between" style={{ width: '100%', gap: '6px' }}>
                    <Badge variant={session.tone}>{session.shortDay}</Badge>
                    <span className="font-mono apx-muted" style={{ fontSize: '0.64rem' }}>
                      {session.duration}
                    </span>
                  </div>
                  <div className="font-racing" style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700, textAlign: 'left' }}>
                    {session.name}
                  </div>
                  <div className="apx-muted" style={{ fontSize: '0.71rem', lineHeight: 1.4, textAlign: 'left' }}>
                    {session.purpose}
                  </div>
                  <span className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--accent-cyan)', marginTop: 'auto' }}>
                    STATUS: {session.status.toUpperCase()}
                  </span>
                </button>
              );
            })}
          </div>

          <Card className="apx-stack-md">
            <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div className="apx-row" style={{ gap: '8px', marginBottom: '4px' }}>
                  <Badge variant={selectedSession.tone}>{selectedSession.day}</Badge>
                  <Badge variant="neutral">{selectedSession.duration}</Badge>
                  <Badge variant="cyan">{selectedSession.status}</Badge>
                </div>
                <h2 className="font-racing" style={{ fontSize: '1.12rem', margin: 0, color: '#fff' }}>
                  {selectedSession.name} ({selectedSession.code})
                </h2>
              </div>

              <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
                {selectedSession.id === 'quali' && (
                  <Button size="sm" variant="cyan" onClick={() => setActiveTab('qualifying')}>
                    Open Qualifying Simulator
                  </Button>
                )}
                {selectedSession.id === 'race' && (
                  <Button size="sm" variant="cyan" onClick={() => setActiveTab('classification')}>
                    View Illustrative Classification
                  </Button>
                )}
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.55, color: 'var(--text-primary)' }}>
              {selectedSession.purpose}
            </p>

            <div className="apx-grid apx-grid--3">
              {selectedSession.highlights.map((item) => (
                <div key={item} className="apx-inset apx-row" style={{ gap: '8px', alignItems: 'flex-start' }}>
                  <CheckCircle2 size={14} style={{ color: 'var(--accent-cyan)', marginTop: 2, flexShrink: 0 }} />
                  <span className="apx-muted" style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>{item}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: QUALIFYING SIMULATOR */}
      {activeTab === 'qualifying' && (
        <div className="apx-wknd-split apx-fade-in">
          <Card className="apx-stack-md">
            <div className="apx-between" style={{ flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span className="apx-eyebrow" style={{ margin: 0 }}>Fictional Knockout Qualifying</span>
                <h2 className="font-racing" style={{ fontSize: '1.05rem', margin: '2px 0 0', color: '#fff' }}>
                  {activeQualiStage.name} ({activeQualiStage.duration})
                </h2>
              </div>

              <div className="apx-segmented" role="tablist" aria-label="Qualifying stages">
                {QUALIFYING_STAGES.map((stage) => (
                  <Button
                    key={stage.id}
                    size="sm"
                    variant={qualiStageId === stage.id ? 'cyan' : 'ghost'}
                    onClick={() => {
                      f1Audio.playClick();
                      setQualiStageId(stage.id);
                    }}
                  >
                    {stage.id}
                  </Button>
                ))}
              </div>
            </div>

            <p className="apx-muted" style={{ margin: 0, fontSize: '0.79rem' }}>
              {activeQualiStage.description}
            </p>

            <div className="apx-wknd-table-wrap">
              <table className="apx-wknd-table">
                <thead>
                  <tr>
                    <th>Pos</th>
                    <th>Fictional Driver</th>
                    <th>Team</th>
                    <th>Lap Time</th>
                    <th>Gap</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeQualiStage.rows.map((row) => {
                    const isEliminated = row.status.includes('ELIMINATED');
                    const isPole = row.status === 'P1 POLE';
                    return (
                      <tr key={row.id} className={isEliminated ? 'is-eliminated' : ''}>
                        <td className="font-mono" style={{ fontWeight: 700, color: isPole ? 'var(--accent-cyan)' : '#fff' }}>
                          P{row.pos}
                        </td>
                        <td>
                          <span className="apx-row" style={{ gap: '8px' }}>
                            <span style={{ width: 3, height: 14, borderRadius: 2, background: row.color, display: 'inline-block' }} />
                            <strong style={{ color: '#fff', fontSize: '0.8rem' }}>{row.name}</strong>
                          </span>
                        </td>
                        <td className="apx-muted" style={{ fontSize: '0.76rem' }}>{row.team}</td>
                        <td className="font-mono" style={{ color: '#fff', fontSize: '0.78rem' }}>{row.lapTime}</td>
                        <td className="font-mono apx-muted" style={{ fontSize: '0.74rem' }}>{row.gap}</td>
                        <td>
                          <Badge variant={isEliminated ? 'red' : isPole ? 'cyan' : 'emerald'}>
                            {row.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Top 10 Starting Grid After Q3 */}
          <Card className="apx-stack-md">
            <div className="apx-between" style={{ gap: '8px' }}>
              <div>
                <span className="apx-eyebrow" style={{ margin: 0 }}>Post-Q3 Formation</span>
                <h3 className="font-racing" style={{ fontSize: '0.98rem', margin: '2px 0 0', color: '#fff' }}>
                  Top 10 Starting Grid
                </h3>
              </div>
              <Badge variant="amber">SIMULATED GRID</Badge>
            </div>

            <div className="apx-wknd-grid-top10">
              {TOP_10_STARTING_GRID.map((slot) => (
                <div key={slot.id} className="apx-wknd-grid-slot" style={{ borderLeftColor: slot.color }}>
                  <div className="apx-between">
                    <span className="font-racing" style={{ fontSize: '0.82rem', color: slot.pos === 1 ? 'var(--accent-cyan)' : '#fff', fontWeight: 800 }}>
                      P{slot.pos}
                    </span>
                    <span className="font-mono apx-muted" style={{ fontSize: '0.68rem' }}>
                      {slot.lapTime}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#e2e8f0' }}>{slot.name}</div>
                  <div className="apx-muted" style={{ fontSize: '0.68rem' }}>{slot.team}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: RACE CONTROL CENTRE (9 FLAGS) */}
      {activeTab === 'flags' && (
        <div className="apx-wknd-split apx-fade-in">
          <Card className="apx-stack-md">
            <div className="apx-between">
              <span className="apx-eyebrow" style={{ margin: 0 }}>FIA Marshal &amp; Light Panel Signals</span>
              <Badge variant="cyan">9 Official Signals</Badge>
            </div>

            <div className="apx-flag-grid" role="radiogroup" aria-label="Select FIA Race Control signal">
              {RACE_CONTROL_FLAGS.map((flag) => {
                const isSelected = flag.id === selectedFlag.id;
                return (
                  <button
                    key={flag.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedFlagId(flag.id);
                    }}
                    className={`apx-flag-card ${isSelected ? 'is-selected' : ''}`.trim()}
                  >
                    <FlagSignalVisual flag={flag} />
                    <div className="font-racing" style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700, marginTop: '4px' }}>
                      {flag.name}
                    </div>
                    <div className="font-mono apx-muted" style={{ fontSize: '0.63rem' }}>
                      {flag.code}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="apx-stack-md apx-tech-detail">
            <div className="apx-row" style={{ gap: '12px' }}>
              <FlagSignalVisual flag={selectedFlag} large />
              <div>
                <Badge variant="cyan">{selectedFlag.code}</Badge>
                <h3 className="font-racing" style={{ fontSize: '1.05rem', margin: '4px 0 0', color: '#fff' }}>
                  {selectedFlag.name}
                </h3>
              </div>
            </div>

            <div className="apx-stack-sm">
              <div className="apx-inset">
                <div className="apx-label" style={{ color: 'var(--accent-cyan)' }}>Signal Meaning</div>
                <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  {selectedFlag.meaning}
                </p>
              </div>
              <div className="apx-inset">
                <div className="apx-label">When Used</div>
                <p className="apx-muted" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.5 }}>
                  {selectedFlag.whenUsed}
                </p>
              </div>
              <div className="apx-inset" style={{ borderColor: 'rgba(225, 6, 0, 0.3)' }}>
                <div className="apx-label" style={{ color: '#f87171' }}>Mandatory Driver Response</div>
                <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.5, color: '#e2e8f0' }}>
                  {selectedFlag.driverResponse}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 4: RACE INCIDENT SIMULATOR */}
      {activeTab === 'incidents' && (
        <div className="apx-wknd-split apx-fade-in">
          <Card className="apx-stack-md">
            <div className="apx-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
              <div>
                <span className="apx-eyebrow" style={{ margin: 0 }}>Fictional Race Control Scenarios</span>
                <h2 className="font-racing" style={{ fontSize: '1rem', margin: '2px 0 0', color: '#fff' }}>
                  Select a Track Incident ({resolvedCount}/{RACE_INCIDENT_SCENARIOS.length} Reviewed)
                </h2>
              </div>
              <Button size="sm" variant="secondary" onClick={handleResetIncidents}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </Button>
            </div>

            <div className="apx-stack-sm">
              {RACE_INCIDENT_SCENARIOS.map((inc) => {
                const isSelected = inc.id === selectedIncident.id;
                const answered = userResponses[inc.id];
                const isRight = answered === inc.correctId;
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      f1Audio.playClick();
                      setSelectedIncidentId(inc.id);
                    }}
                    className={`apx-incident-btn ${isSelected ? 'is-selected' : ''}`.trim()}
                  >
                    <div className="apx-between" style={{ width: '100%', gap: '8px' }}>
                      <span className="font-racing" style={{ fontSize: '0.82rem', color: '#fff', fontWeight: 700, textAlign: 'left' }}>
                        {inc.title}
                      </span>
                      {answered ? (
                        <Badge variant={isRight ? 'emerald' : 'amber'}>
                          {isRight ? 'Verified' : 'Reviewed'}
                        </Badge>
                      ) : revealedIds[inc.id] ? (
                        <Badge variant="cyan">Revealed</Badge>
                      ) : (
                        <span className="font-mono apx-muted" style={{ fontSize: '0.64rem' }}>{inc.category}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="apx-stack-md apx-tech-detail">
            <div>
              <Badge variant="amber">{selectedIncident.category}</Badge>
              <h3 className="font-racing" style={{ fontSize: '1.05rem', margin: '6px 0 0', color: '#fff' }}>
                {selectedIncident.title}
              </h3>
            </div>

            <div className="apx-inset">
              <div className="apx-row" style={{ gap: '6px', marginBottom: '4px' }}>
                <AlertTriangle size={14} style={{ color: '#fbbf24' }} />
                <span className="apx-label" style={{ margin: 0 }}>Scenario Report (Simulated)</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                {selectedIncident.context}
              </p>
            </div>

            <div className="apx-stack-sm">
              <span className="apx-label" style={{ margin: 0 }}>Choose Race-Control Response</span>
              {selectedIncident.options.map((opt) => {
                const picked = chosenOptionId === opt.id;
                const isCorrect = opt.id === selectedIncident.correctId;
                let stateClass = '';
                if (isRevealed && isCorrect) stateClass = 'is-correct';
                else if (picked && !isCorrect) stateClass = 'is-wrong';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(selectedIncident.id, opt.id)}
                    className={`apx-incident-opt ${stateClass}`.trim()}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {!isRevealed && (
              <Button
                size="sm"
                variant="cyan"
                onClick={() => handleRevealIncident(selectedIncident.id)}
                style={{ alignSelf: 'flex-start' }}
              >
                <Eye size={14} />
                <span>Reveal Official Response</span>
              </Button>
            )}

            {isRevealed && (
              <div className="apx-inset" style={{ borderColor: 'rgba(0, 210, 190, 0.35)', background: 'rgba(0, 210, 190, 0.08)' }}>
                <div className="font-racing" style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                  OFFICIAL RACE CONTROL REASONING
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.5, color: '#e2e8f0' }}>
                  {selectedIncident.explanation}
                </p>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 5: ILLUSTRATIVE RACE CLASSIFICATION & POINTS */}
      {activeTab === 'classification' && (
        <div className="apx-wknd-split apx-fade-in">
          <Card className="apx-stack-md">
            <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span className="apx-eyebrow" style={{ margin: 0 }}>ApexRing Grand Prix • 58 Laps</span>
                <h2 className="font-racing" style={{ fontSize: '1.05rem', margin: '2px 0 0', color: '#fff' }}>
                  Illustrative Race Classification
                </h2>
              </div>
              <Badge variant="amber">SIMULATED RESULT</Badge>
            </div>

            <div className="apx-wknd-table-wrap">
              <table className="apx-wknd-table">
                <thead>
                  <tr>
                    <th>Pos</th>
                    <th>Driver</th>
                    <th>Team</th>
                    <th>Laps</th>
                    <th>Time / Gap</th>
                    <th>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {FICTIONAL_RACE_CLASSIFICATION.map((row) => (
                    <tr key={row.pos}>
                      <td className="font-mono" style={{ fontWeight: 800, color: row.pos <= 3 ? 'var(--accent-cyan)' : '#fff' }}>
                        P{row.pos}
                      </td>
                      <td style={{ color: '#fff', fontWeight: 600, fontSize: '0.8rem' }}>{row.driver}</td>
                      <td className="apx-muted" style={{ fontSize: '0.76rem' }}>{row.team}</td>
                      <td className="font-mono">{row.laps}</td>
                      <td className="font-mono" style={{ color: row.pos === 1 ? 'var(--accent-cyan)' : '#cbd5e1', fontSize: '0.77rem' }}>
                        {row.timeOrGap}
                      </td>
                      <td>
                        <Badge variant={row.points > 0 ? 'emerald' : 'neutral'}>
                          {row.points > 0 ? `+${row.points}` : '0'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="apx-stack-md apx-tech-detail">
            <div>
              <span className="apx-eyebrow">FIA Scoring System</span>
              <h3 className="font-racing" style={{ fontSize: '1rem', margin: '2px 0 0', color: '#fff' }}>
                Championship Points Allocation
              </h3>
            </div>
            <p className="apx-muted" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.55 }}>
              In a full-distance Grand Prix, championship points are awarded strictly to the Top 10 classified finishers—accumulating toward both the World Drivers&apos; and Constructors&apos; Championships.
            </p>

            <div className="apx-grid apx-grid--2">
              {F1_POINTS_ALLOCATION.map((slot) => (
                <div key={slot.pos} className="apx-inset apx-between">
                  <span className="font-racing" style={{ fontSize: '0.82rem', color: '#fff' }}>
                    P{slot.pos}
                  </span>
                  <strong className="font-mono" style={{ fontSize: '0.82rem', color: slot.pos <= 3 ? 'var(--accent-cyan)' : '#34d399' }}>
                    {slot.pts} PTS
                  </strong>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
