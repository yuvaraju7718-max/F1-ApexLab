import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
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

  // Handlers for cross-module shortcuts
  const handleDesignCarForDriver = (driver) => {
    // Generate preset matching driver's team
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
  };

  const handleGenerateCircuitLivery = (circuitLivery) => {
    f1Audio.playGearShift();
    setSelectedCircuitLivery({
      ...circuitLivery,
      name: circuitLivery.name,
      customName: circuitLivery.name.toUpperCase().slice(0, 12)
    });
    setActivePage('carstudio');
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  return (
    <div className="min-h-screen bg-[#08090b] text-gray-100 flex flex-col font-sans antialiased overflow-x-hidden">
      {/* Opening 3D Cinematic Experience */}
      {showIntro ? (
        <Intro onComplete={() => setShowIntro(false)} />
      ) : (
        <div className="flex-1 flex flex-col min-h-screen animate-fadeIn">
          {/* Top Navbar */}
          <Navbar activePage={activePage} setActivePage={setActivePage} />

          {/* Main Layout: Desktop Sidebar + Content Area */}
          <div className="flex-1 flex overflow-hidden">
            <Sidebar activePage={activePage} setActivePage={setActivePage} />

            {/* Page View Container */}
            <main className="flex-1 overflow-y-auto pb-20 md:pb-6">
              {activePage === 'dashboard' && (
                <Dashboard 
                  setActivePage={setActivePage}
                  setSelectedDriver={(d) => {
                    handleDesignCarForDriver(d);
                  }}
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
                  }}
                  onEditHelmet={() => {
                    setActivePage('helmetdesigner');
                  }}
                />
              )}

              {activePage === 'settings' && (
                <Settings onReplayIntro={handleReplayIntro} />
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
