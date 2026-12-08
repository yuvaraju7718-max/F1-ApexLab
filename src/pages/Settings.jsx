import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Film,
  Save,
  Check,
  AlertTriangle
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { f1Audio } from '../utils/audio';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, ToggleSwitch } from '../components/ui/FormControls';

export default function Settings({ onReplayIntro }) {
  const [profile, setProfile] = useState(storageService.get('userProfile', { nickname: 'ApexDriver_01', bio: '' }));
  const [soundEnabled, setSoundEnabled] = useState(storageService.get('soundEnabled', true));
  const [reducedMotion, setReducedMotion] = useState(storageService.get('reducedMotion', false));
  const [skipIntroAlways, setSkipIntroAlways] = useState(storageService.get('skipIntroAlways', false));
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    f1Audio.playClick();
    storageService.set('userProfile', profile);
    storageService.set('soundEnabled', soundEnabled);
    storageService.set('reducedMotion', reducedMotion);
    storageService.set('skipIntroAlways', skipIntroAlways);

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleResetData = () => {
    f1Audio.playClick();
    storageService.resetToDefaults();
    window.location.reload();
  };

  return (
    <div className="apx-page apx-page--narrow apx-fade-in">
      <PageHeader
        kicker="System Preferences & Telemetry Profile"
        icon={SettingsIcon}
        title="SETTINGS & ACCESSIBILITY"
        subtitle="Configure your local paddock experience, manage cinematic playback, and adjust audio options."
      />

      <form onSubmit={handleSaveProfile} className="apx-stack-lg">
        <Card className="apx-stack-md">
          <h2 className="apx-section-title">Driver Profile</h2>

          <div className="apx-grid apx-grid--2">
            <Input
              label="Paddock Call-Sign / Nickname"
              type="text"
              value={profile.nickname}
              onChange={(e) => setProfile({ ...profile, nickname: e.target.value })}
              className="font-racing"
              placeholder="ApexDriver_01"
            />

            <Input
              label="Bio / Motorsport Focus"
              type="text"
              value={profile.bio || ''}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Aerodynamics & Pit Wall Strategy"
            />
          </div>
        </Card>

        <Card className="apx-stack-md">
          <h2 className="apx-section-title">Cinematic & Audio Settings</h2>

          <div className="apx-stack-sm">
            <div className="apx-setting-row">
              <div>
                <div className="apx-row" style={{ gap: '8px', fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
                  <Film size={16} style={{ color: 'var(--accent-red)' }} />
                  <span>Replay 3D Opening Cinematic</span>
                </div>
                <p className="apx-muted" style={{ marginTop: 3 }}>
                  Launch the 4-scene Red Bull-inspired F1 car entrance, driver helmet removal, and starting lights.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  f1Audio.playGearShift();
                  onReplayIntro();
                }}
              >
                Replay Intro
              </Button>
            </div>

            <div className="apx-setting-row">
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
                  Always Skip Opening Cinematic
                </div>
                <p className="apx-muted" style={{ marginTop: 3 }}>
                  Directly load into the dashboard when opening ApexLab.
                </p>
              </div>
              <ToggleSwitch
                checked={skipIntroAlways}
                onChange={setSkipIntroAlways}
                label="Always skip opening cinematic"
              />
            </div>

            <div className="apx-setting-row">
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
                  Synthesized Engine Audio
                </div>
                <p className="apx-muted" style={{ marginTop: 3 }}>
                  Enable client-side synthesized V6 hybrid revs, visor snap, and gear shifts.
                </p>
              </div>
              <ToggleSwitch
                checked={soundEnabled}
                onChange={setSoundEnabled}
                label="Enable synthesized engine audio"
              />
            </div>

            <div className="apx-setting-row">
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
                  Reduced Motion Mode
                </div>
                <p className="apx-muted" style={{ marginTop: 3 }}>
                  Bypasses high-speed rotational sweeps and heavy transitions for accessibility.
                </p>
              </div>
              <ToggleSwitch
                checked={reducedMotion}
                onChange={setReducedMotion}
                label="Reduced motion mode"
              />
            </div>
          </div>
        </Card>

        <div className="apx-between" style={{ flexWrap: 'wrap' }}>
          <Button type="submit" variant="primary" size="lg">
            {savedSuccess ? <Check size={16} /> : <Save size={16} />}
            <span>{savedSuccess ? 'Preferences Saved' : 'Save Preferences'}</span>
          </Button>

          <Button type="button" variant="ghost" size="sm" onClick={() => setShowResetConfirm(true)}>
            Reset local browser data
          </Button>
        </div>
      </form>

      {showResetConfirm && (
        <div className="apx-alert apx-alert--error apx-fade-in" style={{ flexDirection: 'column', gap: '12px' }}>
          <div className="apx-row" style={{ gap: '8px', fontWeight: 700 }} >
            <AlertTriangle size={16} />
            <span className="font-racing">CONFIRM LOCAL STORAGE DATA RESET</span>
          </div>
          <p style={{ fontSize: '0.8rem' }}>
            This will reset all saved cars, favourites, and prediction histories back to initial defaults. Are you sure?
          </p>
          <div className="apx-row">
            <Button variant="danger" size="sm" onClick={handleResetData}>
              Yes, Reset All Data
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setShowResetConfirm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="apx-inset apx-stack-sm">
        <div className="apx-kicker" style={{ color: 'var(--text-secondary)' }}>
          ApexLab Architectural Specification
        </div>
        <p className="apx-muted" style={{ lineHeight: 1.55 }}>
          100% frontend-only client architecture. Three.js WebGL 3D rendering. All race calendar data, verified results, and telemetry profiles are bundled and offline capable without external backend servers.
        </p>
      </div>
    </div>
  );
}
