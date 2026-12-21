import { computeAudioMixForScreen, SCREEN_INDEX } from './experience';

/**
 * Arpeggio chord progression of "Una Vida Pasada" (Camilo & Carín León)
 * transposed cleanly in G Major:
 * Verse / Chorus core: G -> Em -> Am7 -> D
 * Pre-chorus color: Em -> C -> G -> Am7 -> D
 */
const VIDA_PASADA_ARPEGGIOS: readonly (readonly number[])[] = [
  // G major (G2, B2, D3, G3, B3, D4)
  [98.0, 123.47, 146.83, 196.0, 246.94, 293.66],
  // E minor (E2, B2, E3, G3, B3, E4)
  [82.41, 123.47, 164.81, 196.0, 246.94, 329.63],
  // A minor 7 (A2, E3, G3, C4, E4, G4)
  [110.0, 164.81, 196.0, 261.63, 329.63, 392.0],
  // D major / D7sus warmth (D3, A3, D4, F#4, C4, D4)
  [146.83, 220.0, 293.66, 369.99, 261.63, 293.66],
  // Second phrase adds warm Cmaj7 -> G -> Am7 -> D
  [130.81, 196.0, 246.94, 329.63, 392.0, 329.63],
  [98.0, 146.83, 196.0, 246.94, 293.66, 392.0],
  [110.0, 164.81, 196.0, 261.63, 329.63, 261.63],
  [146.83, 220.0, 293.66, 369.99, 440.0, 369.99],
];

const ARPEGGIO_STEP_PATTERN = [0, 1, 2, 3, 4, 5, 4, 3];
const STEP_INTERVAL_SEC = 0.46;
const LOOKAHEAD_INTERVAL_MS = 75;
const SCHEDULE_AHEAD_SEC = 0.24;

class VidaPasadaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private dryGainNode: GainNode | null = null;
  private wetGainNode: GainNode | null = null;
  private convolverNode: ConvolverNode | null = null;

  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private chordIdx = 0;
  private stepIdx = 0;
  private started = false;
  private currentScreen = 0;
  private duckedForAudio = false;

  /**
   * Eagerly builds AudioContext and reverb impulse response at startup so the
   * first keypress and unlock transition play without any compilation delay.
   */
  public preload(): void {
    try {
      this.ensureContext();
    } catch {
      // Safe fallback when browser restricts AudioContext before user gesture
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.Q.value = 1.25;

      this.dryGainNode = this.ctx.createGain();
      this.wetGainNode = this.ctx.createGain();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.convolverNode = this.ctx.createConvolver();
      this.convolverNode.buffer = this.createLushImpulseResponse(this.ctx, 2.7, 2.4);

      // Signal routing: notes -> filter -> (dry + convolver->wet) -> masterGain -> destination
      this.filterNode.connect(this.dryGainNode);
      this.filterNode.connect(this.convolverNode);
      this.convolverNode.connect(this.wetGainNode);

      this.dryGainNode.connect(this.masterGain);
      this.wetGainNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyMix(this.currentScreen, 0.05);
    }
    return this.ctx;
  }

  private createLushImpulseResponse(
    ctx: AudioContext,
    durationSec: number,
    decay: number
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const envelope = Math.pow(1 - i / length, decay);
        channelData[i] = (Math.random() * 2 - 1) * envelope * 0.45;
      }
    }
    return impulse;
  }

  private playNoteFrequency(
    freq: number,
    velocity: number,
    durationSec: number,
    startTime?: number
  ): void {
    if (!this.ctx || !this.filterNode) return;
    const when = Math.max(this.ctx.currentTime, startTime ?? this.ctx.currentTime);

    // Warm electric-harp blend: pure sine body + soft triangle harmonic
    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq, when);

    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(freq * 2, when);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.19, when);

    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(velocity, when + 0.032);
    env.gain.exponentialRampToValueAtTime(0.0001, when + durationSec);

    oscA.connect(env);
    oscB.connect(harmonicGain);
    harmonicGain.connect(env);
    env.connect(this.filterNode);

    oscA.start(when);
    oscB.start(when);
    oscA.stop(when + durationSec + 0.06);
    oscB.stop(when + durationSec + 0.06);
  }

  /**
   * Plays one ascending note from the "Una Vida Pasada" G-major chord
   * when a correct digit of the lockscreen PIN is entered, without
   * starting the continuous background arpeggio loop yet.
   */
  public playUnlockKeyNote(digitIndex: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode || !this.masterGain || !this.wetGainNode || !this.dryGainNode) {
      return;
    }

    const trigger = () => {
      if (!this.ctx || !this.filterNode || !this.masterGain || !this.wetGainNode || !this.dryGainNode) {
        return;
      }
      const chord = VIDA_PASADA_ARPEGGIOS[0];
      const safeIdx = Math.max(0, Math.min(chord.length - 1, digitIndex));
      const freq = chord[safeIdx] * 2; // Warm playable octave for mobile speakers

      const now = this.ctx.currentTime;
      const baseMix = computeAudioMixForScreen(SCREEN_INDEX.LOCKSCREEN);

      this.filterNode.frequency.cancelScheduledValues(now);
      this.filterNode.frequency.setTargetAtTime(baseMix.filterHz + safeIdx * 240 + 520, now, 0.04);

      this.wetGainNode.gain.cancelScheduledValues(now);
      this.wetGainNode.gain.setTargetAtTime(0.68, now, 0.04);

      this.dryGainNode.gain.cancelScheduledValues(now);
      this.dryGainNode.gain.setTargetAtTime(0.68, now, 0.04);

      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.36, now, 0.025);

      this.playNoteFrequency(freq, 0.56, 1.45);
    };

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(trigger)
        .catch(() => {});
    } else {
      trigger();
    }
  }

  public unlockAndStart(screenIndex: number): void {
    this.currentScreen = screenIndex;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Autoplay restriction may keep suspended until next gesture
      });
    }

    this.applyMix(screenIndex, 0.85);

    if (!this.started) {
      this.started = true;
      this.nextNoteTime = ctx.currentTime + 0.04;
      this.runScheduler();
      this.schedulerId = window.setInterval(() => {
        this.runScheduler();
      }, LOOKAHEAD_INTERVAL_MS);
    }
  }

  private runScheduler(): void {
    if (!this.ctx || !this.filterNode) return;
    if (this.ctx.state !== 'running') return;
    if (this.currentScreen >= SCREEN_INDEX.VIDEO) return;

    // Prevent catch-up burst if tab was temporarily backgrounded
    if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
      this.nextNoteTime = this.ctx.currentTime + 0.02;
    }

    while (this.nextNoteTime < this.ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleArpeggioNote(this.nextNoteTime);
      this.nextNoteTime += STEP_INTERVAL_SEC;
    }
  }

  public setScreen(screenIndex: number): void {
    this.currentScreen = screenIndex;
    if (!this.ctx) return;

    const fadeSec = screenIndex >= SCREEN_INDEX.VIDEO ? 1.15 : 1.35;
    this.applyMix(screenIndex, fadeSec);
  }

  private applyMix(screenIndex: number, rampDurationSec: number): void {
    if (!this.ctx || !this.masterGain || !this.filterNode || !this.dryGainNode || !this.wetGainNode) {
      return;
    }

    const now = this.ctx.currentTime;
    const params = computeAudioMixForScreen(screenIndex);
    const effectiveGain = this.duckedForAudio ? params.gain * 0.06 : params.gain;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(Math.max(0, effectiveGain), now, rampDurationSec * 0.35);

    this.filterNode.frequency.cancelScheduledValues(now);
    this.filterNode.frequency.setTargetAtTime(params.filterHz, now, rampDurationSec * 0.4);

    this.wetGainNode.gain.cancelScheduledValues(now);
    this.wetGainNode.gain.setTargetAtTime(params.reverbWet, now, rampDurationSec * 0.4);

    this.dryGainNode.gain.cancelScheduledValues(now);
    this.dryGainNode.gain.setTargetAtTime(params.dryGain, now, rampDurationSec * 0.4);
  }

  private scheduleArpeggioNote(startTime: number): void {
    const chord = VIDA_PASADA_ARPEGGIOS[this.chordIdx % VIDA_PASADA_ARPEGGIOS.length];
    const noteIndex = ARPEGGIO_STEP_PATTERN[this.stepIdx % ARPEGGIO_STEP_PATTERN.length];
    const freq = chord[noteIndex];
    const velocity = noteIndex === 0 ? 0.62 : noteIndex === 5 ? 0.48 : 0.4;

    this.playNoteFrequency(freq, velocity, 1.85, startTime);

    this.stepIdx++;
    if (this.stepIdx >= ARPEGGIO_STEP_PATTERN.length) {
      this.stepIdx = 0;
      this.chordIdx = (this.chordIdx + 1) % VIDA_PASADA_ARPEGGIOS.length;
    }
  }

  /**
   * Smoothly lowers the arpeggio volume while "Ganas remix.mp3" plays
   * on Screen 2, and restores it cleanly when paused, ended, or leaving.
   */
  public setDucked(ducked: boolean): void {
    if (this.duckedForAudio === ducked) return;
    this.duckedForAudio = ducked;
    this.applyMix(this.currentScreen, ducked ? 0.35 : 0.65);
  }

  public dispose(): void {
    this.duckedForAudio = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.started = false;
  }
}

export const audioEngine = new VidaPasadaAudioEngine();
