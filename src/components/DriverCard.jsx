import React from 'react';
import { Heart, Trophy, ArrowRight, Palette } from 'lucide-react';
import { getTeamById } from '../data/teams';
import { f1Audio } from '../utils/audio';
import { Button, IconButton } from './ui/Button';
import { Badge } from './ui/Card';

export default function DriverCard({ driver, isFavorite, onToggleFavorite, onViewProfile, onDesignCar }) {
  const team = getTeamById(driver.teamId);

  return (
    <article className="apx-entity-card">
      <div
        className="apx-entity-card__stripe"
        style={{ background: team.primaryColor || 'var(--accent-red)' }}
      />

      <div className="apx-entity-card__body">
        <div className="apx-stack-sm">
          <div className="apx-between">
            <span
              className="font-racing"
              style={{ fontSize: '1.4rem', fontWeight: 900, color: team.primaryColor || '#fff' }}
            >
              #{driver.number}
            </span>

            <div className="apx-row" style={{ gap: '8px' }}>
              <Badge variant="neutral">
                {driver.flag} {driver.countryCode}
              </Badge>
              <IconButton
                active={isFavorite}
                onClick={(e) => {
                  e.stopPropagation();
                  f1Audio.playClick();
                  onToggleFavorite(driver.id);
                }}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
              </IconButton>
            </div>
          </div>

          <div
            className="apx-driver-banner"
            style={{ background: driver.avatarGradient || 'linear-gradient(135deg, #1f2937, #111827)' }}
          >
            <div className="apx-driver-banner__scrim" />
            <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
              <div
                className="font-racing"
                style={{
                  fontSize: '2.15rem',
                  fontWeight: 900,
                  lineHeight: 1,
                  color: '#fff',
                  textShadow: '0 4px 16px rgba(0,0,0,0.65)'
                }}
              >
                #{driver.number}
              </div>
              <div
                className="font-telemetry"
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.88)',
                  letterSpacing: '0.14em',
                  marginTop: 6
                }}
              >
                {team.shortName}
              </div>
            </div>
            {driver.worldChampionships > 0 && (
              <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}>
                <Badge variant="amber">
                  <Trophy size={11} />
                  <span>{driver.worldChampionships}x WDC</span>
                </Badge>
              </div>
            )}
          </div>

          <div>
            <h3 className="apx-card-title">{driver.name}</h3>
            <p className="apx-muted" style={{ marginTop: 2 }}>{team.name}</p>
          </div>

          <p className="apx-subtitle apx-clamp-2" style={{ fontSize: '0.78rem' }}>
            {driver.shortBio}
          </p>
        </div>

        <div className="apx-stack-sm">
          <div className="apx-stat-strip">
            <div>
              <div className="apx-stat-strip__label">WINS</div>
              <div className="apx-stat-strip__val">{driver.raceWins}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">PODIUMS</div>
              <div className="apx-stat-strip__val">{driver.podiums}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">POLES</div>
              <div className="apx-stat-strip__val">{driver.polePositions}</div>
            </div>
          </div>

          <div className="apx-grid apx-grid--2" style={{ gap: '8px' }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                f1Audio.playClick();
                onViewProfile(driver);
              }}
            >
              <span>Telemetry</span>
              <ArrowRight size={13} />
            </Button>

            <Button
              variant="soft-red"
              size="sm"
              onClick={() => {
                f1Audio.playGearShift();
                onDesignCar(driver);
              }}
              title="Design a car for this driver"
            >
              <Palette size={13} />
              <span>Design Car</span>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
