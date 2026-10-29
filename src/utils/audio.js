/**
 * ApexLab Synthesized Web Audio Engine
 * Produces authentic racing engine harmonics, turbo whine, gear changes and UI audio
 * completely client-side without external asset dependencies.
 */

class F1AudioEngine {
  constructor() {
    this.ctx = null;
    this.engineGain = null;
    this.engineOsc = null;
    this.subOsc = null;
    this.filter = null;
    this.isPlayingEngine = false;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // Audio fallback safe
    }
  }

  playGearShift() {
    try {
      this.init();
      if (!this.ctx) return;
      const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      whiteNoise.start();
    } catch {
      // safe fallback
    }
  }

  playPaddockChime() {
    try {
      this.init();
      if (!this.ctx) return;
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const startTime = this.ctx.currentTime + idx * 0.08;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.5);
      });
    } catch {
      // safe fallback
    }
  }

  playVisorClick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {
      // safe fallback
    }
  }

  startEngineRev(durationSeconds = 6) {
    try {
      this.init();
      if (!this.ctx || this.isPlayingEngine) return;
      this.isPlayingEngine = true;

      const now = this.ctx.currentTime;

      // Turbo / Main V6 oscillator
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';

      // Sub rumble
      this.subOsc = this.ctx.createOscillator();
      this.subOsc.type = 'triangle';

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(350, now);

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(0.001, now);

      // Connect
      this.engineOsc.connect(this.filter);
      this.subOsc.connect(this.filter);
      this.filter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      // Simulation sequence:
      // 0-1s: idle roar (90Hz)
      this.engineOsc.frequency.setValueAtTime(95, now);
      this.subOsc.frequency.setValueAtTime(47, now);
      this.engineGain.gain.linearRampToValueAtTime(0.2, now + 0.5);

      // 1-2.5s: hard acceleration into frame (95Hz -> 380Hz)
      this.engineOsc.frequency.exponentialRampToValueAtTime(360, now + 2.5);
      this.subOsc.frequency.exponentialRampToValueAtTime(180, now + 2.5);
      this.filter.frequency.exponentialRampToValueAtTime(2200, now + 2.5);

      // 2.5-4s: heavy braking and downshift decel (360Hz -> 110Hz)
      this.engineOsc.frequency.exponentialRampToValueAtTime(120, now + 4.2);
      this.subOsc.frequency.exponentialRampToValueAtTime(60, now + 4.2);
      this.filter.frequency.exponentialRampToValueAtTime(450, now + 4.2);

      // 4.2-6s: idle purr then fade out
      this.engineGain.gain.setValueAtTime(0.18, now + 4.2);
      this.engineGain.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);

      this.engineOsc.start(now);
      this.subOsc.start(now);

      this.engineOsc.stop(now + durationSeconds);
      this.subOsc.stop(now + durationSeconds);

      setTimeout(() => {
        this.isPlayingEngine = false;
      }, durationSeconds * 1000);
    } catch (e) {
      console.warn('Audio rev could not play:', e);
      this.isPlayingEngine = false;
    }
  }

  stopAll() {
    try {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
      }
      this.isPlayingEngine = false;
    } catch {
      // safe fallback
    }
  }
}

export const f1Audio = new F1AudioEngine();
