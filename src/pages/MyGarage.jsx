import React, { useState } from 'react';
import {
  Warehouse,
  Car,
  Heart,
  Target,
  Award,
  Trash2,
  Copy,
  Edit3,
  Download,
  ArrowRight
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { getDriverById } from '../data/drivers';
import { getTeamById } from '../data/teams';
import { getCircuitById } from '../data/circuits';
import { ACHIEVEMENTS } from '../data/achievements';
import { VERIFIED_RACE_RESULTS } from '../data/raceResults';
import { calculatePredictionScore } from '../services/predictionService';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button, IconButton } from '../components/ui/Button';
import { Card, Badge } from '../components/ui/Card';
import { F1CarEmblem, DriverNumberCrest } from '../components/ui/MotorsportVisuals';

const GARAGE_TABS = [
  { id: 'cars', label: 'Saved Cars', icon: Car },
  { id: 'drivers', label: 'Favourite Drivers', icon: Heart },
  { id: 'circuits', label: 'Favourite Circuits', icon: Heart },
  { id: 'predictions', label: 'Prediction History', icon: Target },
  { id: 'achievements', label: 'Achievements', icon: Award }
];

export default function MyGarage({ onEditCar, setActivePage }) {
  const [activeTab, setActiveTab] = useState('cars');
  const [savedCars, setSavedCars] = useState(storageService.getSavedCars());
  const [favDrivers, setFavDrivers] = useState(storageService.get('favouriteDrivers', []));
  const [favCircuits, setFavCircuits] = useState(storageService.get('favouriteCircuits', []));
  const [predictions] = useState(storageService.getPredictions());
  const [unlockedAchievements] = useState(storageService.getUnlockedAchievements());
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const handleDeleteCar = (carId) => {
    f1Audio.playClick();
    const updated = storageService.deleteCar(carId);
    setSavedCars(updated);
    setDeleteConfirmId(null);
  };

  const handleDuplicateCar = (carId) => {
    f1Audio.playClick();
    const updated = storageService.duplicateCar(carId);
    setSavedCars(updated);
  };

  const handleExportDataBackup = () => {
    f1Audio.playClick();
    const backupJson = storageService.exportAllData();
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ApexLab-Full-UserData-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="Personal Telemetry Repository"
        icon={Warehouse}
        title="MY GARAGE"
        subtitle="Manage your custom race car builds, predictions, bookmarks, and unlocked badges."
        actions={
          <Button variant="secondary" onClick={handleExportDataBackup}>
            <Download size={15} style={{ color: 'var(--accent-emerald)' }} />
            <span>Export User Data File</span>
          </Button>
        }
      />

      <div className="apx-tabs" role="tablist">
        {GARAGE_TABS.map((tab) => {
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

      {/* TAB 1: SAVED CARS */}
      {activeTab === 'cars' && (
        <div>
          {savedCars.length === 0 ? (
            <div className="apx-empty">
              <Car size={40} style={{ color: 'var(--text-muted)' }} />
              <h3 className="apx-card-title">No Saved Cars in Garage Yet</h3>
              <p className="apx-subtitle" style={{ maxWidth: 380 }}>
                Head into the 3D Car Studio to design, fine-tune downforce wings, and save your custom livery designs.
              </p>
              <Button variant="primary" onClick={() => setActivePage('carstudio')}>
                <span>Open Car Studio</span>
                <ArrowRight size={15} />
              </Button>
            </div>
          ) : (
            <div className="apx-grid apx-grid--3">
              {savedCars.map((car) => (
                <article key={car.id} className="apx-entity-card">
                  <div className="apx-entity-card__body">
                    <div className="apx-stack-sm">
                      <div className="apx-between">
                        <span
                          className="font-racing"
                          style={{ fontSize: '1.25rem', fontWeight: 900, color: car.wheelRimColor || '#fcd800' }}
                        >
                          #{car.driverNumber ?? 1}
                        </span>
                        <div className="apx-row" style={{ gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {car.teamName && (
                            <Badge variant={car.isConceptLivery ? 'amber' : 'cyan'}>
                              {car.teamName}
                            </Badge>
                          )}
                          <Badge variant="cyan">
                            {car.modelMode === 'procedural' ? 'Procedural' : car.isConceptLivery ? 'W14 Concept' : 'W14 GLB'}
                          </Badge>
                          <Badge variant="neutral" style={{ textTransform: 'capitalize' }}>
                            {car.paintFinish || 'Matte'}
                          </Badge>
                        </div>
                      </div>

                      <div className="apx-inset apx-stack-sm" style={{ alignItems: 'center', textAlign: 'center', padding: '16px 12px' }}>
                        <F1CarEmblem
                          bodyColor={car.bodyColor || '#10223d'}
                          wingColor={car.frontWingColor || '#ea1d2d'}
                          accentColor={car.haloColor || '#00d2be'}
                          width={126}
                        />
                        <div className="font-racing apx-clamp-1" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', marginTop: 4 }}>
                          {car.name}
                        </div>
                        <div className="font-mono apx-muted">{car.customName}</div>
                      </div>

                      <div className="apx-swatch-row">
                        <span className="apx-swatch-dot" style={{ background: car.bodyColor }} />
                        <span className="apx-swatch-dot" style={{ background: car.frontWingColor }} />
                        <span className="apx-swatch-dot" style={{ background: car.haloColor }} />
                        <span className="apx-swatch-dot" style={{ background: car.wheelRimColor }} />
                      </div>
                    </div>

                    <div className="apx-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                      <Button
                        variant="primary"
                        size="sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          f1Audio.playGearShift();
                          if (onEditCar) onEditCar(car);
                        }}
                      >
                        <Edit3 size={13} />
                        <span>Edit in 3D</span>
                      </Button>

                      <IconButton onClick={() => handleDuplicateCar(car.id)} title="Duplicate car" aria-label="Duplicate car">
                        <Copy size={15} />
                      </IconButton>

                      {deleteConfirmId === car.id ? (
                        <Button variant="danger" size="sm" onClick={() => handleDeleteCar(car.id)}>
                          Confirm?
                        </Button>
                      ) : (
                        <IconButton onClick={() => setDeleteConfirmId(car.id)} title="Delete car" aria-label="Delete car">
                          <Trash2 size={15} />
                        </IconButton>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FAVOURITE DRIVERS */}
      {activeTab === 'drivers' && (
        <div>
          {favDrivers.length === 0 ? (
            <div className="apx-empty">
              <p className="apx-subtitle">No favourite drivers bookmarked yet. Tap the heart icon on any driver card in DriverZone!</p>
            </div>
          ) : (
            <div className="apx-grid apx-grid--3">
              {favDrivers.map((dId) => {
                const driver = getDriverById(dId);
                return (
                  <Card key={dId} padding="sm" className="apx-between">
                    <div className="apx-row">
                      <DriverNumberCrest
                        number={driver.number}
                        teamShort={getTeamById(driver.teamId)?.shortName || 'F1'}
                        gradient={driver.avatarGradient}
                        size="sm"
                      />
                      <div>
                        <div className="font-racing" style={{ fontWeight: 700, fontSize: '0.88rem', color: '#fff' }}>
                          {driver.name}
                        </div>
                        <div className="apx-muted">
                          {driver.team} • #{driver.number}
                        </div>
                      </div>
                    </div>
                    <IconButton
                      active
                      onClick={() => {
                        const updated = storageService.toggleFavouriteDriver(dId);
                        setFavDrivers(updated);
                      }}
                      aria-label={`Remove ${driver.name} from favorites`}
                    >
                      <Heart size={15} fill="currentColor" />
                    </IconButton>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FAVOURITE CIRCUITS */}
      {activeTab === 'circuits' && (
        <div>
          {favCircuits.length === 0 ? (
            <div className="apx-empty">
              <p className="apx-subtitle">No favourite circuits bookmarked yet. Tap the heart icon in TrackMind!</p>
            </div>
          ) : (
            <div className="apx-grid apx-grid--3">
              {favCircuits.map((cId) => {
                const circuit = getCircuitById(cId);
                return (
                  <Card key={cId} padding="sm" className="apx-between">
                    <div className="apx-row">
                      <span style={{ fontSize: '1.6rem' }}>{circuit.flag}</span>
                      <div>
                        <div className="font-racing" style={{ fontWeight: 700, fontSize: '0.88rem', color: '#fff' }}>
                          {circuit.name}
                        </div>
                        <div className="apx-muted">
                          {circuit.country} • {circuit.circuitLengthKm} km
                        </div>
                      </div>
                    </div>
                    <IconButton
                      active
                      onClick={() => {
                        const updated = storageService.toggleFavouriteCircuit(cId);
                        setFavCircuits(updated);
                      }}
                      aria-label={`Remove ${circuit.name} from favorites`}
                    >
                      <Heart size={15} fill="currentColor" />
                    </IconButton>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PREDICTION HISTORY */}
      {activeTab === 'predictions' && (
        <div className="apx-stack-sm">
          {Object.keys(predictions).length === 0 ? (
            <div className="apx-empty">
              <p className="apx-subtitle">No predictions submitted yet. Enter the GridPredict challenge!</p>
            </div>
          ) : (
            Object.keys(predictions).map((roundId) => {
              const pred = predictions[roundId];
              const verified = VERIFIED_RACE_RESULTS[roundId];
              const score = calculatePredictionScore(pred, verified);

              return (
                <Card key={roundId} padding="sm" className="apx-between" style={{ flexWrap: 'wrap' }}>
                  <div className="apx-stack-sm" style={{ gap: '6px' }}>
                    <div className="apx-row" style={{ gap: '8px' }}>
                      <span className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-red)', textTransform: 'uppercase' }}>
                        {roundId.replace('-', ' ')}
                      </span>
                      <Badge variant={score.status === 'scored' ? 'amber' : 'neutral'}>{score.details}</Badge>
                    </div>
                    <div className="apx-row-wrap" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <span>P1: <strong style={{ color: '#fff' }}>{getDriverById(pred.winnerId)?.name}</strong></span>
                      <span>•</span>
                      <span>P2: <strong style={{ color: '#fff' }}>{getDriverById(pred.secondId)?.name}</strong></span>
                      <span>•</span>
                      <span>P3: <strong style={{ color: '#fff' }}>{getDriverById(pred.thirdId)?.name}</strong></span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: '0.75rem' }}>
                    <div className="apx-muted">Submitted</div>
                    <div className="font-mono" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(pred.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* TAB 6: ACHIEVEMENTS */}
      {activeTab === 'achievements' && (() => {
        const earnedXp = ACHIEVEMENTS.reduce(
          (sum, ach) => (unlockedAchievements.includes(ach.id) ? sum + ach.xp : sum),
          0
        );
        const totalXp = ACHIEVEMENTS.reduce((sum, ach) => sum + ach.xp, 0);
        return (
          <div className="apx-stack-md">
            <Card padding="sm" className="apx-stack-sm">
              <div className="apx-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
                <span className="font-racing" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                  BADGE MASTERY: {unlockedAchievements.length} / {ACHIEVEMENTS.length} UNLOCKED
                </span>
                <Badge variant="amber">{earnedXp} / {totalXp} TOTAL XP</Badge>
              </div>
              <div className="apx-progress">
                <div
                  className="apx-progress__fill"
                  style={{
                    width: `${Math.round((earnedXp / Math.max(1, totalXp)) * 100)}%`,
                    background: 'linear-gradient(90deg, var(--accent-amber), var(--accent-cyan))'
                  }}
                />
              </div>
            </Card>

            <div className="apx-grid apx-grid--3">
              {ACHIEVEMENTS.map((ach) => {
                const isUnlocked = unlockedAchievements.includes(ach.id);
                return (
                  <Card
                    key={ach.id}
                    padding="sm"
                    className="apx-stack-sm"
                    style={{ opacity: isUnlocked ? 1 : 0.48 }}
                  >
                    <div className="apx-between">
                      <div className="apx-row" style={{ gap: '8px' }}>
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            background: isUnlocked ? ach.badgeColor : '#4b5563'
                          }}
                        />
                        <span className="font-racing" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                          {ach.name}
                        </span>
                      </div>
                      <Badge variant="amber">+{ach.xp} XP</Badge>
                    </div>
                    <p className="apx-subtitle" style={{ fontSize: '0.78rem' }}>{ach.description}</p>
                    <div className="apx-between apx-muted" style={{ fontSize: '0.68rem', paddingTop: 4 }}>
                      <span>CATEGORY: {ach.category.toUpperCase()}</span>
                      <span style={{ color: isUnlocked ? '#34d399' : 'var(--text-muted)', fontWeight: 700 }}>
                        {isUnlocked ? '✓ UNLOCKED' : 'LOCKED'}
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
