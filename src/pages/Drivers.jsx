import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  ArrowLeftRight,
  Trophy,
  Palette
} from 'lucide-react';
import { DRIVERS, getDriverById } from '../data/drivers';
import { TEAMS, getTeamById } from '../data/teams';
import DriverCard from '../components/DriverCard';
import Modal from '../components/Modal';
import { storageService } from '../services/storageService';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/FormControls';
import { DriverNumberCrest } from '../components/ui/MotorsportVisuals';

export default function Drivers({ onSelectDriverForCarStudio, initialDriver = null }) {
  const [drivers] = useState(DRIVERS);
  const [favouriteDrivers, setFavouriteDrivers] = useState(storageService.get('favouriteDrivers', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('grid');

  const [profileModalDriver, setProfileModalDriver] = useState(initialDriver);
  const [faceoffDriver1, setFaceoffDriver1] = useState(DRIVERS[0]);
  const [faceoffDriver2, setFaceoffDriver2] = useState(DRIVERS[6]);

  const toggleFavorite = (driverId) => {
    const updated = storageService.toggleFavouriteDriver(driverId);
    setFavouriteDrivers(updated);
  };

  const filteredDrivers = drivers.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(d.number).includes(searchQuery);
    const matchesTeam = selectedTeamFilter === 'all' || d.teamId === selectedTeamFilter;
    return matchesSearch && matchesTeam;
  });

  return (
    <div className="apx-page apx-fade-in">
      <PageHeader
        kicker="2026 Formula 1 Drivers Roster"
        icon={Users}
        title="DRIVERZONE"
        subtitle="Official 22-driver grid across 11 teams, telemetry profiles, and head-to-head faceoff analysis."
        actions={
          <div className="apx-segmented">
            <button
              type="button"
              onClick={() => {
                f1Audio.playClick();
                setActiveTab('grid');
              }}
              className={`apx-tab ${activeTab === 'grid' ? 'apx-tab--active' : ''}`.trim()}
            >
              All 22 Drivers
            </button>
            <button
              type="button"
              onClick={() => {
                f1Audio.playClick();
                setActiveTab('faceoff');
              }}
              className={`apx-tab ${activeTab === 'faceoff' ? 'apx-tab--active' : ''}`.trim()}
            >
              <ArrowLeftRight size={14} />
              <span>Driver Faceoff</span>
            </button>
          </div>
        }
      />

      {activeTab === 'grid' ? (
        <>
          <Card padding="sm" className="apx-between" style={{ flexWrap: 'wrap' }}>
            <div className="apx-search-wrap">
              <Search size={16} className="apx-search-icon" />
              <input
                type="text"
                placeholder="Search by driver name, number, team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="apx-input apx-input--search"
                aria-label="Search drivers"
              />
            </div>

            <div className="apx-row" style={{ minWidth: 200 }}>
              <Filter size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <select
                value={selectedTeamFilter}
                onChange={(e) => setSelectedTeamFilter(e.target.value)}
                className="apx-select"
                aria-label="Filter by team"
              >
                <option value="all">All 11 Teams</option>
                {TEAMS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortName}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          <div className="apx-grid apx-grid--4">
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
        <Card className="apx-stack-lg">
          <div style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto' }} className="apx-stack-sm">
            <h2 className="apx-section-title" style={{ fontSize: '1.15rem' }}>
              Head-to-Head Comparison
            </h2>
            <p className="apx-subtitle" style={{ fontSize: '0.8rem' }}>
              Direct side-by-side statistical telemetry comparison using verified historical and season results.
            </p>
          </div>

          <div className="apx-grid apx-grid--2">
            {[
              { label: 'Select Driver 1', driver: faceoffDriver1, setter: setFaceoffDriver1 },
              { label: 'Select Driver 2', driver: faceoffDriver2, setter: setFaceoffDriver2 }
            ].map((slot, index) => (
              <div key={index} className="apx-inset apx-stack-md">
                <Select
                  label={slot.label}
                  value={slot.driver.id}
                  onChange={(e) => slot.setter(getDriverById(e.target.value))}
                  className="font-racing"
                >
                  {DRIVERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (#{d.number} - {d.team})
                    </option>
                  ))}
                </Select>

                <div className="apx-row">
                  <DriverNumberCrest
                    number={slot.driver.number}
                    teamShort={getTeamById(slot.driver.teamId)?.shortName || 'F1'}
                    gradient={slot.driver.avatarGradient}
                    size="sm"
                  />
                  <div>
                    <div className="font-racing" style={{ fontWeight: 700, color: '#fff' }}>
                      {slot.driver.name}
                    </div>
                    <div className="apx-muted">
                      {slot.driver.team} • #{slot.driver.number}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="apx-table-wrap">
            <table className="apx-table">
              <thead>
                <tr>
                  <th>{faceoffDriver1.name}</th>
                  <th className="font-telemetry">METRIC</th>
                  <th>{faceoffDriver2.name}</th>
                </tr>
              </thead>
              <tbody>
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
                  const maxVal = Math.max(1, row.v1, row.v2);
                  return (
                    <tr key={idx}>
                      <td className={is1Higher ? 'apx-table-win' : ''}>
                        <div>
                          {row.v1}
                          {is1Higher && (
                            <Trophy size={13} style={{ color: 'var(--accent-amber)', verticalAlign: '-2px', marginLeft: 5 }} />
                          )}
                        </div>
                        <div className="apx-progress" style={{ marginTop: 6, height: 4 }}>
                          <div
                            className="apx-progress__fill"
                            style={{
                              width: `${(row.v1 / maxVal) * 100}%`,
                              background: is1Higher ? 'var(--accent-cyan)' : 'var(--text-muted)'
                            }}
                          />
                        </div>
                      </td>
                      <td className="font-telemetry">{row.label}</td>
                      <td className={is2Higher ? 'apx-table-win' : ''}>
                        <div>
                          {row.v2}
                          {is2Higher && (
                            <Trophy size={13} style={{ color: 'var(--accent-amber)', verticalAlign: '-2px', marginLeft: 5 }} />
                          )}
                        </div>
                        <div className="apx-progress" style={{ marginTop: 6, height: 4 }}>
                          <div
                            className="apx-progress__fill"
                            style={{
                              width: `${(row.v2 / maxVal) * 100}%`,
                              background: is2Higher ? 'var(--accent-red)' : 'var(--text-muted)'
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="apx-inset apx-muted" style={{ textAlign: 'center' }}>
            Source: Bundled 2026 Formula 1 Historical and Grid Statistics. All figures are verified.
          </div>
        </Card>
      )}

      {profileModalDriver && (
        <Modal
          isOpen={!!profileModalDriver}
          onClose={() => setProfileModalDriver(null)}
          title={`TELEMETRY PROFILE • ${profileModalDriver.name.toUpperCase()}`}
        >
          <div className="apx-inset apx-row">
            <DriverNumberCrest
              number={profileModalDriver.number}
              teamShort={getTeamById(profileModalDriver.teamId)?.shortName || 'F1'}
              gradient={profileModalDriver.avatarGradient}
              size="lg"
            />
            <div style={{ flex: 1 }}>
              <div className="apx-row" style={{ gap: '8px' }}>
                <h3 className="apx-card-title" style={{ fontSize: '1.25rem' }}>{profileModalDriver.name}</h3>
                <span className="font-mono" style={{ color: 'var(--accent-red)', fontWeight: 700 }}>
                  #{profileModalDriver.number}
                </span>
              </div>
              <p className="apx-muted" style={{ marginTop: 3 }}>
                {profileModalDriver.team} • {profileModalDriver.nationality} {profileModalDriver.flag}
              </p>
              <p className="apx-quote" style={{ marginTop: 8 }}>"{profileModalDriver.quote}"</p>
            </div>
          </div>

          <div className="apx-stat-strip" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
            <div>
              <div className="apx-stat-strip__label">WDC</div>
              <div className="apx-stat-strip__val">{profileModalDriver.worldChampionships}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">WINS</div>
              <div className="apx-stat-strip__val">{profileModalDriver.raceWins}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">PODIUMS</div>
              <div className="apx-stat-strip__val">{profileModalDriver.podiums}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">POLES</div>
              <div className="apx-stat-strip__val">{profileModalDriver.polePositions}</div>
            </div>
          </div>

          <div className="apx-stack-sm">
            <h4 className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>Career Overview</h4>
            <p className="apx-inset apx-subtitle" style={{ fontSize: '0.8125rem' }}>
              {profileModalDriver.shortBio}
            </p>
          </div>

          <div className="apx-stack-sm">
            <h4 className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>Verified Career Highlights</h4>
            <ul className="apx-stack-sm" style={{ listStyle: 'none' }}>
              {profileModalDriver.verifiedHighlights.map((hl, i) => (
                <li key={i} className="apx-inset apx-row" style={{ padding: '10px 14px', fontSize: '0.8125rem' }}>
                  <Trophy size={15} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
            <Button
              variant="primary"
              onClick={() => {
                const driverToDesign = profileModalDriver;
                setProfileModalDriver(null);
                if (onSelectDriverForCarStudio) {
                  onSelectDriverForCarStudio(driverToDesign);
                }
              }}
            >
              <Palette size={15} />
              <span>Design Car for this Driver</span>
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
