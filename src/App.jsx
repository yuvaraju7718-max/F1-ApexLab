import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Intro from './pages/Intro';
import Dashboard from './pages/Dashboard';
import CarStudio from './pages/CarStudio';
import Drivers from './pages/Drivers';
import HelmetDesigner from './pages/HelmetDesigner';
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

  const handleDesignCarForDriver = (driver) => {
    f1Audio.playGearShift();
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
    <div className="min-h-screen bg-[#08090b] text-gray-100 flex flex-col font-sans antialiased selection:bg-red-600 selection:text-white">
      {/* Opening 3D Cinematic Experience */}
      {showIntro ? (
        <Intro onComplete={() => setShowIntro(false)} />
      ) : (
        <div className="flex-1 flex flex-col min-h-screen animate-fadeIn">
          {/* Top Clean Modern Navbar */}
          <Navbar activePage={activePage} setActivePage={setActivePage} />

          {/* Full-width Natural Page View */}
          <main className="flex-1 pb-16">
            {activePage === 'dashboard' && (
              <Dashboard 
                setActivePage={setActivePage}
                setSelectedDriver={handleDesignCarForDriver}
                setSelectedCircuit={() => setActivePage('trackmind')}
              />
            )}

            {activePage === 'carstudio' && (
              <CarStudio 
                initialPreset={selectedDriverForCarStudio || selectedCircuitLivery} 
              />
            )}

            {activePage === 'drivers' && (
              <Drivers 
                onSelectDriverForCarStudio={handleDesignCarForDriver}
              />
            )}

            {activePage === 'helmetdesigner' && (
              <HelmetDesigner />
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
                  setSelectedDriverForCarStudio(car);
                  setActivePage('carstudio');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onEditHelmet={() => {
                  setActivePage('helmetdesigner');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {activePage === 'settings' && (
              <Settings onReplayIntro={handleReplayIntro} />
            )}
          </main>

          {/* Clean Modern Web Footer */}
          <footer className="border-t border-white/10 bg-black/40 py-8 px-4 text-center text-xs text-gray-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <span className="font-racing font-bold text-white tracking-wider">APEXLAB</span>
                <span>•</span>
                <span>The Interactive F1 Fan Experience (2026 Edition)</span>
              </div>
              <div className="flex items-center space-x-6 text-gray-400">
                <button onClick={() => setActivePage('carstudio')} className="hover:text-white transition-colors">Car Studio</button>
                <button onClick={() => setActivePage('drivers')} className="hover:text-white transition-colors">Drivers</button>
                <button onClick={() => setActivePage('trackmind')} className="hover:text-white transition-colors">Circuits</button>
                <button onClick={() => setActivePage('challenges')} className="hover:text-white transition-colors">Predictions</button>
                <button onClick={() => setActivePage('settings')} className="hover:text-white transition-colors">Settings</button>
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
