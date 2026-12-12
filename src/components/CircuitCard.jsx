import React from 'react';
import { Heart, MapPin, ArrowRight, Palette } from 'lucide-react';
import { f1Audio } from '../utils/audio';
import { Button, IconButton } from './ui/Button';
import { Badge } from './ui/Card';

export default function CircuitCard({
  circuit,
  isFavorite,
  isQuizMastered = false,
  onToggleFavorite,
  onLearnMore,
  onGenerateLivery
}) {
  return (
    <article className="apx-entity-card">
      <div className="apx-entity-card__body">
        <div className="apx-stack-sm">
          <div className="apx-between">
            <div className="apx-row" style={{ gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>{circuit.flag}</span>
              <span className="font-mono apx-muted" style={{ fontWeight: 700 }}>ROUND {circuit.round}</span>
            </div>

            <div className="apx-row" style={{ gap: '6px' }}>
              {isQuizMastered && <Badge variant="emerald">✓ Mastered</Badge>}
              <Badge variant="red">{circuit.difficulty}</Badge>
              <IconButton
                active={isFavorite}
                onClick={(e) => {
                  e.stopPropagation();
                  f1Audio.playClick();
                  onToggleFavorite(circuit.id);
                }}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
              </IconButton>
            </div>
          </div>

          <div>
            <h3 className="apx-card-title apx-clamp-1">{circuit.name}</h3>
            <p className="apx-row apx-muted" style={{ gap: '4px', marginTop: 3 }}>
              <MapPin size={12} style={{ color: 'var(--accent-red)' }} />
              <span>{circuit.location}, {circuit.country}</span>
            </p>
          </div>

          <div className="apx-track-preview">
            <svg viewBox="0 0 450 400" className="apx-track-svg">
              <path
                d={circuit.svgPath}
                fill="none"
                stroke="#222b3d"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={circuit.svgPath}
                fill="none"
                stroke="#e10600"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="100" cy="280" r="5" fill="#f59e0b" />
            </svg>
            <span
              className="font-telemetry apx-muted"
              style={{ position: 'absolute', bottom: 8, right: 10, fontSize: '0.65rem' }}
            >
              {circuit.raceDirection.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="apx-stack-sm">
          <div className="apx-stat-strip">
            <div>
              <div className="apx-stat-strip__label">LENGTH</div>
              <div className="apx-stat-strip__val">{circuit.circuitLengthKm} km</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">CORNERS</div>
              <div className="apx-stat-strip__val">{circuit.corners}</div>
            </div>
            <div>
              <div className="apx-stat-strip__label">DRS</div>
              <div className="apx-stat-strip__val">{circuit.drsZones} ZONES</div>
            </div>
          </div>

          <div className="apx-between" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            <span>Lap Record</span>
            <span className="font-mono" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
              {circuit.lapRecord.time} ({circuit.lapRecord.driver})
            </span>
          </div>

          <div className="apx-grid apx-grid--2" style={{ gap: '8px', marginTop: 4 }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                f1Audio.playClick();
                onLearnMore(circuit);
              }}
            >
              <span>Track Guide</span>
              <ArrowRight size={13} />
            </Button>

            <Button
              variant="soft-red"
              size="sm"
              onClick={() => {
                f1Audio.playGearShift();
                onGenerateLivery(circuit);
              }}
              title="Open Car Studio with livery inspired by this circuit"
            >
              <Palette size={13} />
              <span>Theme Car</span>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
