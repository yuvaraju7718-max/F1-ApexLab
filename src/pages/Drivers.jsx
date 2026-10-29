import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  ArrowLeftRight, 
  Trophy, 
  Flag, 
  Heart, 
  ChevronRight,
  Palette,
  X
} from 'lucide-react';
import { DRIVERS, getDriverById } from '../data/drivers';
import { TEAMS, getTeamById } from '../data/teams';
import DriverCard from '../components/DriverCard';
import Modal from '../components/Modal';
import { storageService } from '../services/storageService';
import { f1Audio } from '../utils/audio';

export default function Drivers({ onSelectDriverForCarStudio, initialDriver = null }) {
  const [drivers] = useState(DRIVERS);
  const [favouriteDrivers, setFavouriteDrivers] = useState(storageService.get('favouriteDrivers', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('grid'); // 'grid' | 'faceoff'

  // Profile Modal State
  const [profileModalDriver, setProfileModalDriver] = useState(initialDriver);

  // Faceoff State
  const [faceoffDriver1, setFaceoffDriver1] = useState(DRIVERS[0]); // Norris
  const [faceoffDriver2, setFaceoffDriver2] = useState(DRIVERS[6]); // Verstappen

  const toggleFavorite = (driverId) => {
    const updated = storageService.toggleFavouriteDriver(driverId);
    setFavouriteDrivers(updated);
  };

  const filteredDrivers = drivers.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          String(d.number).includes(searchQuery);
    const matchesTeam = selectedTeamFilter === 'all' || d.teamId === selectedTeamFilter;
    return matchesSearch && matchesTeam;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header & Sub-Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-telemetry text-red-500 mb-1">
            <Users className="w-4 h-4" />
            <span>2026 FORMULA 1 DRIVERS ROSTER</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-racing font-black text-white tracking-wide">
            DRIVERZONE
          </h1>
          <p className="text-xs text-gray-400">
            Official 22-driver grid across 11 teams, telemetry profiles, and head-to-head faceoff analysis.
          </p>
        </div>

        {/* Tab Toggle: Grid vs Faceoff */}
        <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10 self-start md:self-auto">
          <button
            onClick={() => { f1Audio.playClick(); setActiveTab('grid'); }}
            className={`px-4 py-2 rounded-lg text-xs font-racing font-bold tracking-wider transition-colors ${
              activeTab === 'grid' 
                ? 'bg-red-600 text-white shadow-md shadow-red-950/40' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            ALL 22 DRIVERS
          </button>
          <button
            onClick={() => { f1Audio.playClick(); setActiveTab('faceoff'); }}
            className={`px-4 py-2 rounded-lg text-xs font-racing font-bold tracking-wider transition-colors flex items-center space-x-1.5 ${
              activeTab === 'faceoff' 
                ? 'bg-red-600 text-white shadow-md shadow-red-950/40' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>DRIVER FACEOFF</span>
          </button>
        </div>
      </div>

      {activeTab === 'grid' ? (
        <>
          {/* Filters Bar */}
          <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by driver name, number, team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50"
              />
            </div>

            {/* Team Dropdown Filter */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={selectedTeamFilter}
                onChange={(e) => setSelectedTeamFilter(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-red-500/50"
              >
                <option value="all">All 11 Teams</option>
                {TEAMS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Drivers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredDrivers.map((driver) => (
              <DriverCard
                key={driver.id}
                driver={driver}
                isFavorite={favouriteDrivers.includes(driver.id)}
                onToggleFavorite={toggleFavorite}
                onViewProfile={(d) => setProfileModalDriver(d)}
                onDesignCar={(d) => {
                  if (onSelectDriverForCarStudio) {
                    onSelectDriverForCarStudio(d);
                  }
                }}
              />
            ))}
          </div>
        </>
      ) : (
        /* Driver Faceoff Mode */
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
            <div className="text-center max-w-xl mx-auto space-y-1">
              <h2 className="text-xl font-racing font-black text-white tracking-wide">
                HEAD-TO-HEAD COMPARISON
              </h2>
              <p className="text-xs text-gray-400">
                Direct side-by-side statistical telemetry comparison using verified historical and season results.
              </p>
            </div>

            {/* Drivers Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Driver 1 Selector */}
              <div className="space-y-3 p-4 rounded-2xl bg-black/30 border border-white/5">
                <label className="text-xs font-telemetry text-gray-400 block">SELECT DRIVER 1</label>
                <select
                  value={faceoffDriver1.id}
                  onChange={(e) => setFaceoffDriver1(getDriverById(e.target.value))}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-sm font-racing font-bold text-white"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>

                <div className="flex items-center space-x-3 pt-2">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: faceoffDriver1.avatarGradient }}
                  >
                    🏎️
                  </div>
                  <div>
                    <div className="font-racing font-bold text-white">{faceoffDriver1.name}</div>
                    <div className="text-xs text-gray-400">{faceoffDriver1.team} • #{faceoffDriver1.number}</div>
                  </div>
                </div>
              </div>

              {/* Driver 2 Selector */}
              <div className="space-y-3 p-4 rounded-2xl bg-black/30 border border-white/5">
                <label className="text-xs font-telemetry text-gray-400 block">SELECT DRIVER 2</label>
                <select
                  value={faceoffDriver2.id}
                  onChange={(e) => setFaceoffDriver2(getDriverById(e.target.value))}
                  className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-sm font-racing font-bold text-white"
                >
                  {DRIVERS.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (#{d.number} - {d.team})</option>
                  ))}
                </select>

                <div className="flex items-center space-x-3 pt-2">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: faceoffDriver2.avatarGradient }}
                  >
                    🏎️
                  </div>
                  <div>
                    <div className="font-racing font-bold text-white">{faceoffDriver2.name}</div>
                    <div className="text-xs text-gray-400">{faceoffDriver2.team} • #{faceoffDriver2.number}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-gray-500 font-telemetry">
                    <th className="py-3 px-4 font-racing text-white text-sm">{faceoffDriver1.name}</th>
                    <th className="py-3 px-4 uppercase">METRIC</th>
                    <th className="py-3 px-4 font-racing text-white text-sm">{faceoffDriver2.name}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    { label: 'World Championships', v1: faceoffDriver1.worldChampionships, v2: faceoffDriver2.worldChampionships },
                    { label: 'Grand Prix Wins', v1: faceoffDriver1.raceWins, v2: faceoffDriver2.raceWins },
                    { label: 'Podium Finishes', v1: faceoffDriver1.podiums, v2: faceoffDriver2.podiums },
                    { label: 'Pole Positions', v1: faceoffDriver1.polePositions, v2: faceoffDriver2.polePositions },
                    { label: 'Career Points', v1: faceoffDriver1.careerPoints, v2: faceoffDriver2.careerPoints },
                    { label: 'Grand Prix Entries', v1: faceoffDriver1.grandPrixEntries, v2: faceoffDriver2.grandPrixEntries },
                    { label: 'Fastest Laps', v1: faceoffDriver1.fastestLaps, v2: faceoffDriver2.fastestLaps }
                  ].map((row, idx) => {
                    const is1Higher = row.v1 > row.v2;
                    const is2Higher = row.v2 > row.v1;
                    return (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className={`py-3 px-4 font-racing font-bold ${is1Higher ? 'text-emerald-400 text-sm' : 'text-gray-300'}`}>
                          {row.v1} {is1Higher && '👑'}
                        </td>
                        <td className="py-3 px-4 text-gray-400 font-telemetry">{row.label}</td>
                        <td className={`py-3 px-4 font-racing font-bold ${is2Higher ? 'text-emerald-400 text-sm' : 'text-gray-300'}`}>
                          {row.v2} {is2Higher && '👑'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-[11px] text-gray-400 text-center">
              Source: Bundled 2026 Formula 1 Historical and Grid Statistics. All figures are verified.
            </div>
          </div>
        </div>
      )}

      {/* Driver Profile Modal */}
      {profileModalDriver && (
        <Modal
          isOpen={!!profileModalDriver}
          onClose={() => setProfileModalDriver(null)}
          title={`TELEMETRY PROFILE • ${profileModalDriver.name.toUpperCase()}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5">
            {/* Profile Hero */}
            <div className="flex items-center space-x-4 p-4 rounded-2xl bg-black/40 border border-white/10">
              <div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-xl"
                style={{ background: profileModalDriver.avatarGradient }}
              >
                🏎️
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-racing font-black text-white">{profileModalDriver.name}</h3>
                  <span className="text-sm font-mono font-bold text-red-500">#{profileModalDriver.number}</span>
                </div>
                <p className="text-xs text-gray-400">{profileModalDriver.team} • {profileModalDriver.nationality} {profileModalDriver.flag}</p>
                <p className="text-xs text-gray-300 mt-2 italic leading-relaxed">
                  "{profileModalDriver.quote}"
                </p>
              </div>
            </div>

            {/* Career Overview */}
            <div>
              <h4 className="text-xs font-racing font-bold text-gray-400 uppercase tracking-wider mb-2">
                Career Overview
              </h4>
              <p className="text-xs text-gray-300 leading-relaxed bg-black/20 p-3 rounded-xl border border-white/5">
                {profileModalDriver.shortBio}
              </p>
            </div>

            {/* Verified Career Highlights */}
            <div>
              <h4 className="text-xs font-racing font-bold text-gray-400 uppercase tracking-wider mb-2">
                Verified Career Highlights
              </h4>
              <ul className="space-y-1.5 text-xs text-gray-300">
                {profileModalDriver.verifiedHighlights.map((hl, i) => (
                  <li key={i} className="flex items-start space-x-2 p-2 rounded-lg bg-black/20 border border-white/5">
                    <Trophy className="w-3.5 h-3.5 text-yellow-500 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Modal Bottom Actions */}
            <div className="pt-2 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  const driverToDesign = profileModalDriver;
                  setProfileModalDriver(null);
                  if (onSelectDriverForCarStudio) {
                    onSelectDriverForCarStudio(driverToDesign);
                  }
                }}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-xs shadow-lg shadow-red-950/40 transition-colors"
              >
                <Palette className="w-4 h-4" />
                <span>DESIGN CAR FOR THIS DRIVER</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
