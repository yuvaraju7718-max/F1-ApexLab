import React, { useState } from 'react';
import { 
  Warehouse, 
  Car, 
  HardHat, 
  Heart, 
  Target, 
  Award, 
  Trash2, 
  Copy, 
  Edit3, 
  Download, 
  Upload, 
  ArrowRight,
  Sparkles,
  Trophy,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { getDriverById } from '../data/drivers';
import { getCircuitById } from '../data/circuits';
import { ACHIEVEMENTS } from '../data/achievements';
import { VERIFIED_RACE_RESULTS } from '../data/raceResults';
import { calculatePredictionScore } from '../services/predictionService';
import { f1Audio } from '../utils/audio';

const GARAGE_TABS = [
  { id: 'cars', label: 'Saved Cars', icon: Car },
  { id: 'helmets', label: 'Saved Helmets', icon: HardHat },
  { id: 'drivers', label: 'Favourite Drivers', icon: Heart },
  { id: 'circuits', label: 'Favourite Circuits', icon: Heart },
  { id: 'predictions', label: 'Prediction History', icon: Target },
  { id: 'achievements', label: 'Achievements', icon: Award }
];

export default function MyGarage({ onEditCar, onEditHelmet, setActivePage }) {
  const [activeTab, setActiveTab] = useState('cars');
  const [savedCars, setSavedCars] = useState(storageService.getSavedCars());
  const [savedHelmets, setSavedHelmets] = useState(storageService.getSavedHelmets());
  const [favDrivers, setFavDrivers] = useState(storageService.get('favouriteDrivers', []));
  const [favCircuits, setFavCircuits] = useState(storageService.get('favouriteCircuits', []));
  const [predictions, setPredictions] = useState(storageService.getPredictions());
  const [unlockedAchievements, setUnlockedAchievements] = useState(storageService.getUnlockedAchievements());
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Car actions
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

  // Helmet actions
  const handleDeleteHelmet = (helmetId) => {
    f1Audio.playClick();
    const updated = storageService.deleteHelmet(helmetId);
    setSavedHelmets(updated);
    setDeleteConfirmId(null);
  };

  // Export User Data Backup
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
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header & Export Backup */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-telemetry text-red-500 mb-1">
            <Warehouse className="w-4 h-4" />
            <span>PERSONAL TELEMETRY REPOSITORY</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-racing font-black text-white tracking-wide">
            MY GARAGE
          </h1>
          <p className="text-xs text-gray-400">
            Manage your custom race car builds, helmet specs, predictions, bookmarks, and unlocked badges.
          </p>
        </div>

        <button
          onClick={handleExportDataBackup}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-racing font-bold text-xs transition-colors self-start md:self-auto"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>EXPORT USER DATA FILE</span>
        </button>
      </div>

      {/* Tabs Bar */}
      <div className="flex space-x-2 overflow-x-auto pb-2 border-b border-white/10">
        {GARAGE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { f1Audio.playClick(); setActiveTab(tab.id); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-racing font-bold tracking-wider shrink-0 transition-colors ${
                isActive 
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/40' 
                  : 'bg-black/30 border border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SAVED CARS */}
      {activeTab === 'cars' && (
        <div className="space-y-4">
          {savedCars.length === 0 ? (
            <div className="p-12 text-center glass-panel rounded-3xl border border-white/10 space-y-3">
              <Car className="w-12 h-12 text-gray-500 mx-auto" />
              <h3 className="font-racing font-bold text-white text-base">No Saved Cars in Garage Yet</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Head into the 3D Car Studio to design, fine-tune downforce wings, and save your custom livery designs.
              </p>
              <button
                onClick={() => setActivePage('carstudio')}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs inline-flex items-center space-x-2 shadow-lg shadow-red-950/40"
              >
                <span>OPEN CAR STUDIO</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedCars.map((car) => (
                <div key={car.id} className="glass-panel rounded-2xl overflow-hidden border border-white/10 p-5 space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xl font-racing font-black" style={{ color: car.wheelRimColor || '#fcd800' }}>
                        #{car.driverNumber ?? 1}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300 font-mono capitalize">
                        {car.paintFinish || 'Matte'}
                      </span>
                    </div>

                    <div className="h-32 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-white/5 flex flex-col items-center justify-center p-3 mb-3">
                      <div className="text-4xl mb-1">🏎️</div>
                      <div className="text-xs font-racing font-bold text-white text-center line-clamp-1">{car.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{car.customName}</div>
                    </div>

                    <div className="flex items-center space-x-1.5 mb-2">
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: car.bodyColor }}></span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: car.frontWingColor }}></span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: car.haloColor }}></span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: car.wheelRimColor }}></span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => {
                          f1Audio.playGearShift();
                          if (onEditCar) onEditCar(car);
                        }}
                        className="flex-1 mr-2 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>EDIT IN 3D</span>
                      </button>

                      <button
                        onClick={() => handleDuplicateCar(car.id)}
                        title="Duplicate car"
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {deleteConfirmId === car.id ? (
                        <button
                          onClick={() => handleDeleteCar(car.id)}
                          className="ml-2 px-2.5 py-2 rounded-xl bg-red-700 text-white text-xs font-bold animate-pulse"
                        >
                          Confirm?
                        </button>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(car.id)}
                          title="Delete car"
                          className="ml-2 p-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-gray-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAVED HELMETS */}
      {activeTab === 'helmets' && (
        <div className="space-y-4">
          {savedHelmets.length === 0 ? (
            <div className="p-12 text-center glass-panel rounded-3xl border border-white/10 space-y-3">
              <HardHat className="w-12 h-12 text-gray-500 mx-auto" />
              <h3 className="font-racing font-bold text-white text-base">No Saved Helmets</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Customize your aerodynamic helmet visor and racing numbers in the Helmet Lab.
              </p>
              <button
                onClick={() => setActivePage('helmetdesigner')}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-racing font-bold text-xs inline-flex items-center space-x-2"
              >
                <span>OPEN HELMET LAB</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedHelmets.map((h) => (
                <div key={h.id} className="glass-panel rounded-2xl overflow-hidden border border-white/10 p-5 space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-racing font-bold text-white text-sm">{h.name}</span>
                      <span className="text-xs font-mono font-bold text-red-400">#{h.driverNumber}</span>
                    </div>

                    <div className="h-32 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-white/5 flex flex-col items-center justify-center p-3 mb-3">
                      <div className="text-4xl mb-1">🪖</div>
                      <div className="text-xs font-racing font-bold text-white">{h.initials || 'APX'}</div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: h.baseColor }}></span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: h.stripeColor }}></span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: h.visorColor }}></span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                    <button
                      onClick={() => {
                        f1Audio.playGearShift();
                        if (onEditHelmet) onEditHelmet(h);
                      }}
                      className="flex-1 mr-2 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-racing font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>EDIT HELMET</span>
                    </button>

                    {deleteConfirmId === h.id ? (
                      <button
                        onClick={() => handleDeleteHelmet(h.id)}
                        className="px-2.5 py-2 rounded-xl bg-red-700 text-white text-xs font-bold animate-pulse"
                      >
                        Confirm?
                      </button>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(h.id)}
                        title="Delete helmet"
                        className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FAVOURITE DRIVERS */}
      {activeTab === 'drivers' && (
        <div className="space-y-4">
          {favDrivers.length === 0 ? (
            <div className="p-8 text-center glass-panel rounded-2xl border border-white/10 text-xs text-gray-400">
              No favourite drivers bookmarked yet. Tap the heart icon on any driver card in DriverZone!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favDrivers.map((dId) => {
                const driver = getDriverById(dId);
                return (
                  <div key={dId} className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: driver.avatarGradient }}
                      >
                        🏎️
                      </div>
                      <div>
                        <div className="font-racing font-bold text-white text-sm">{driver.name}</div>
                        <div className="text-xs text-gray-400">{driver.team} • #{driver.number}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const updated = storageService.toggleFavouriteDriver(dId);
                        setFavDrivers(updated);
                      }}
                      className="p-2 text-red-500 hover:text-gray-400"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FAVOURITE CIRCUITS */}
      {activeTab === 'circuits' && (
        <div className="space-y-4">
          {favCircuits.length === 0 ? (
            <div className="p-8 text-center glass-panel rounded-2xl border border-white/10 text-xs text-gray-400">
              No favourite circuits bookmarked yet. Tap the heart icon in TrackMind!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favCircuits.map((cId) => {
                const circuit = getCircuitById(cId);
                return (
                  <div key={cId} className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{circuit.flag}</span>
                      <div>
                        <div className="font-racing font-bold text-white text-sm">{circuit.name}</div>
                        <div className="text-xs text-gray-400">{circuit.country} • {circuit.circuitLengthKm} km</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const updated = storageService.toggleFavouriteCircuit(cId);
                        setFavCircuits(updated);
                      }}
                      className="p-2 text-red-500 hover:text-gray-400"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PREDICTION HISTORY */}
      {activeTab === 'predictions' && (
        <div className="space-y-4">
          {Object.keys(predictions).length === 0 ? (
            <div className="p-8 text-center glass-panel rounded-2xl border border-white/10 text-xs text-gray-400">
              No predictions submitted yet. Enter the GridPredict challenge!
            </div>
          ) : (
            <div className="space-y-3">
              {Object.keys(predictions).map((roundId) => {
                const pred = predictions[roundId];
                const verified = VERIFIED_RACE_RESULTS[roundId];
                const score = calculatePredictionScore(pred, verified);

                return (
                  <div key={roundId} className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-bold text-red-500 uppercase">{roundId.replace('-', ' ')}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          score.status === 'scored' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-gray-400'
                        }`}>
                          {score.details}
                        </span>
                      </div>
                      <div className="text-xs text-gray-300 mt-2 flex flex-wrap gap-2">
                        <span>P1: <strong className="text-white">{getDriverById(pred.winnerId)?.name}</strong></span> • 
                        <span>P2: <strong className="text-white">{getDriverById(pred.secondId)?.name}</strong></span> • 
                        <span>P3: <strong className="text-white">{getDriverById(pred.thirdId)?.name}</strong></span>
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <div className="text-gray-500">Submitted:</div>
                      <div className="text-gray-300 font-mono">{new Date(pred.submittedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: ACHIEVEMENTS */}
      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = unlockedAchievements.includes(ach.id);
            return (
              <div 
                key={ach.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isUnlocked 
                    ? 'glass-panel border-white/20 bg-gradient-to-br from-white/5 to-transparent' 
                    : 'bg-black/30 border-white/5 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span 
                      className="w-3 h-3 rounded-full" 
                      style={{ background: isUnlocked ? ach.badgeColor : '#4b5563' }}
                    />
                    <span className="text-xs font-racing font-bold text-white">{ach.name}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-yellow-400">+{ach.xp} XP</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{ach.description}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-gray-500">
                  <span>CATEGORY: {ach.category.toUpperCase()}</span>
                  <span className={isUnlocked ? 'text-emerald-400 font-bold' : 'text-gray-600'}>
                    {isUnlocked ? '✓ UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
