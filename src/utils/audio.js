import { assetUrl } from '../utils/assetUrl';

class SoundManager {
  constructor() {
    this.ctx = null;
    this.bgTimer = null;
    this.isBgPlaying = false;
    this.stepIndex = 0;
  }

  getContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playWav(src, fallbackFn, muted = false) {
    if (muted) return;
    try {
      const audio = new Audio(src);
      audio.volume = 0.6;
      audio.play().catch(() => {
        if (fallbackFn) fallbackFn();
      });
    } catch {
      if (fallbackFn) fallbackFn();
    }
  }

  playShutter(muted = false) {
    this.playWav(
      assetUrl('/sounds/shutter.wav'),
      () => {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      },
      muted
    );
  }

  playCountdown(muted = false) {
    this.playWav(
      assetUrl('/sounds/countdown.wav'),
      () => {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
      },
      muted
    );
  }

  playComplete(muted = false) {
    this.playWav(assetUrl('/sounds/complete.wav'), null, muted);
  }

  startBackgroundMusic() {
    if (this.isBgPlaying) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.isBgPlaying = true;

    // Gentle pastel music-box chord progression (C - Am - F - G)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      440.0, 523.25, 659.25, 523.25,
      349.23, 440.0, 523.25, 659.25,
      392.0, 493.88, 587.33, 493.88,
    ];

    const playNextNote = () => {
      if (!this.isBgPlaying) return;
      const c = this.getContext();
      if (!c) return;
      const now = c.currentTime;
      const freq = melody[this.stepIndex % melody.length];
      this.stepIndex += 1;

      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    };

    playNextNote();
    this.bgTimer = window.setInterval(playNextNote, 580);
  }

  stopBackgroundMusic() {
    this.isBgPlaying = false;
    if (this.bgTimer) {
      window.clearInterval(this.bgTimer);
      this.bgTimer = null;
    }
  }
}

export const soundManager = new SoundManager();
