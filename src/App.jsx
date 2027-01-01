import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Intro from './pages/Intro';
import Dashboard from './pages/Dashboard';
import CarStudio from './pages/CarStudio';
import TechLab from './pages/TechLab';
import AeroLab from './pages/AeroLab';
import StrategyLab from './pages/StrategyLab';
import TelemetryLab from './pages/TelemetryLab';
import PowerUnitLab from './pages/PowerUnitLab';
import RaceWeekendLab from './pages/RaceWeekendLab';
import Drivers from './pages/Drivers';
import TrackMind from './pages/TrackMind';
import Challenges from './pages/Challenges';
import MyGarage from './pages/MyGarage';
import Settings from './pages/Settings';
import { storageService } from './services/storageService';
import { f1Audio } from './utils/audio';

export default function App() {
  const [showIntro, setShowIntro] = useState(() => {
    const skipAlways = storageService.get('skipIntroAlways', false);
    const completed = storageService.get('introCompleted', false);
    return !skipAlways && !completed;
  });

  const [activePage, setActivePage] = useState('dashboard');
  const [selectedDriverForCarStudio, setSelectedDriverForCarStudio] = useState(null);
  const [selectedCircuitLivery, setSelectedCircuitLivery] = useState(null);
  const [explorerFocusTarget, setExplorerFocusTarget] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activePage]);

  const handleInspectComponentFromTechLab = (componentId) => {
    setExplorerFocusTarget({
      studioMode: 'explore',
      componentId,
      token: Date.now()
    });
    setActivePage('carstudio');
  };

  const handleOpenCarStudioMode = ({
    studioMode = 'customize',
    componentId = null,
    focusSection = null
  } = {}) => {
    f1Audio.playClick();
    setExplorerFocusTarget({
      studioMode,
      componentId,
      focusSection,
      token: Date.now()
    });
    setActivePage('carstudio');
  };

  const handleDesignCarForDriver = (driver) => {
    f1Audio.playGearShift();
    setExplorerFocusTarget(null);
    setSelectedDriverForCarStudio({
      id: driver.teamId,
      name: `${driver.name} Spec Livery`,
      driverNumber: driver.number,
      customName: `${driver.team.toUpperCase()} #${driver.number}`,
      bodyColor: driver.teamId === 'ferrari' ? '#d6001c' :
                 driver.teamId === 'mclaren' ? '#ff8000' :
                 driver.teamId === 'mercedes' ? '#1e2329' :
                 driver.teamId === 'astonmartin' ? '#00594f' :
                 driver.teamId === 'williams' ? '#004fe8' :
                 driver.teamId === 'alpine' ? '#0078d4' :
                 driver.teamId === 'audi' ? '#2b2d33' :
                 driver.teamId === 'cadillac' ? '#111215' : '#10223d',
      frontWingColor: driver.teamId === 'mclaren' ? '#141416' : '#ea1d2d',
      rearWingColor: '#ea1d2d',
      paintFinish: 'matte'
    });
    setActivePage('carstudio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateCircuitLivery = (circuitLivery) => {
    f1Audio.playGearShift();
    setExplorerFocusTarget(null);
    setSelectedCircuitLivery({
      ...circuitLivery,
      name: circuitLivery.name,
      customName: circuitLivery.name.toUpperCase().slice(0, 12)
    });
    setActivePage('carstudio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  return (
    <div className="apx-app">
      {showIntro ? (
        <Intro onComplete={() => setShowIntro(false)} />
      ) : (
        <div className="apx-app apx-fade-in">
          <Navbar
            activePage={activePage}
            setActivePage={setActivePage}
            onOpenCarStudioMode={handleOpenCarStudioMode}
          />

          <main className="apx-main">
            {activePage === 'dashboard' && (
              <Dashboard
                setActivePage={setActivePage}
                onOpenCarStudioMode={handleOpenCarStudioMode}
                setSelectedDriver={handleDesignCarForDriver}
                setSelectedCircuit={() => setActivePage('trackmind')}
              />
            )}

            {activePage === 'carstudio' && (
              <CarStudio
                initialPreset={selectedDriverForCarStudio || selectedCircuitLivery}
                initialExplorerTarget={explorerFocusTarget}
              />
            )}

            {activePage === 'techlab' && (
              <TechLab
                onInspectComponent={handleInspectComponentFromTechLab}
                onOpenAeroLab={() => setActivePage('aerolab')}
              />
            )}

            {activePage === 'aerolab' && (
              <AeroLab
                onOpenTechLab={() => setActivePage('techlab')}
                onInspectComponent={handleInspectComponentFromTechLab}
              />
            )}

            {activePage === 'strategylab' && (
              <StrategyLab
                onOpenTrackMind={() => setActivePage('trackmind')}
                onOpenGridPredict={() => setActivePage('challenges')}
              />
            )}

            {activePage === 'telemetrylab' && (
              <TelemetryLab
                onOpenTechLab={() => setActivePage('techlab')}
                onOpenAeroLab={() => setActivePage('aerolab')}
                onOpenStrategyLab={() => setActivePage('strategylab')}
                onOpenTrackMind={() => setActivePage('trackmind')}
              />
            )}

            {activePage === 'powerunitlab' && (
              <PowerUnitLab
                onOpenTechLab={() => setActivePage('techlab')}
                onOpenAeroLab={() => setActivePage('aerolab')}
                onOpenTelemetryLab={() => setActivePage('telemetrylab')}
                onOpenStrategyLab={() => setActivePage('strategylab')}
              />
            )}

            {activePage === 'raceweekend' && (
              <RaceWeekendLab
                onOpenStrategyLab={() => setActivePage('strategylab')}
                onOpenTrackMind={() => setActivePage('trackmind')}
                onOpenTelemetryLab={() => setActivePage('telemetrylab')}
                onOpenGridPredict={() => setActivePage('challenges')}
              />
            )}

            {activePage === 'drivers' && (
              <Drivers
                onSelectDriverForCarStudio={handleDesignCarForDriver}
              />
            )}

            {activePage === 'trackmind' && (
              <TrackMind
                onGenerateLivery={handleGenerateCircuitLivery}
              />
            )}

            {activePage === 'challenges' && (
              <Challenges />
            )}

            {activePage === 'garage' && (
              <MyGarage
                setActivePage={setActivePage}
                onEditCar={(car) => {
                  setExplorerFocusTarget(null);
                  setSelectedDriverForCarStudio(car);
                  setActivePage('carstudio');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {activePage === 'settings' && (
              <Settings onReplayIntro={handleReplayIntro} />
            )}
          </main>

          <footer className="apx-footer">
            <div className="apx-footer-inner">
              <div className="apx-row">
                <span className="font-racing" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>APEXLAB</span>
                <span>•</span>
                <span>The Interactive F1 Fan Experience (2026 Edition)</span>
              </div>
              <div className="apx-footer-links">
                <button type="button" onClick={() => setActivePage('carstudio')}>Car Studio</button>
                <button type="button" onClick={() => setActivePage('techlab')}>Tech Lab</button>
                <button type="button" onClick={() => setActivePage('aerolab')}>Aero Lab</button>
                <button type="button" onClick={() => setActivePage('powerunitlab')}>Power Unit Lab</button>
                <button type="button" onClick={() => setActivePage('telemetrylab')}>Telemetry Lab</button>
                <button type="button" onClick={() => setActivePage('strategylab')}>Strategy Lab</button>
                <button type="button" onClick={() => setActivePage('raceweekend')}>Race Weekend</button>
                <button type="button" onClick={() => setActivePage('drivers')}>Drivers</button>
                <button type="button" onClick={() => setActivePage('trackmind')}>Circuits</button>
                <button type="button" onClick={() => setActivePage('challenges')}>Predictions</button>
                <button type="button" onClick={() => setActivePage('settings')}>Settings</button>
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
