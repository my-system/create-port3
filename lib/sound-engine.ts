/**
 * Tactile & Ambient Web Audio API sound engine for The Architect's Monograph.
 * Synthesizes:
 * 1. Architectural studio ambient soundscape (warm sunlit room tone, slow-breathing
 *    open D-major-9th felt harmonic bed, and sparse soft felt-piano overtones).
 * 2. Tactile book/studio foley (archival paper rustle, mechanical detent click, ink stamp).
 * Zero external audio assets; safely no-ops on SSR or restricted browsers.
 */

interface AmbientGraph {
  masterGain: GainNode;
  roomSource: AudioBufferSourceNode;
  roomLfo: OscillatorNode;
  harmonicOscs: OscillatorNode[];
  harmonicLfos: OscillatorNode[];
  chimeTimer: number | null;
  stopTimer: number | null;
}

const FELT_PALETTE_HZ = [
  293.66, // D4
  329.63, // E4
  369.99, // F#4
  440.0, // A4
  493.88, // B4
  587.33, // D5
  659.25, // E5
] as const;

class MonographSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private ambient: AmbientGraph | null = null;
  private ambientTargetGain = 0;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.syncAmbientState(0, 0.65);
    }
  }

  private ensureContext(allowWhenDisabled = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!allowWhenDisabled && !this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Unlocks Web Audio inside a user gesture (e.g. clicking the closed book cover)
   * so ambient fade-in starts smoothly without browser autoplay interruption.
   */
  public unlock(): void {
    const ctx = this.ensureContext(false);
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  /**
   * Smoothly starts, holds, or fades out the Architect's Monograph ambient soundscape.
   */
  public syncAmbientState(targetGain: number, fadeDurationSec = 2.2): void {
    const clampedTarget = Math.max(0, Math.min(0.25, targetGain));
    this.ambientTargetGain = clampedTarget;

    if (clampedTarget <= 0.0005) {
      this.fadeOutAndTeardown(fadeDurationSec);
      return;
    }

    const ctx = this.ensureContext(false);
    if (!ctx) return;

    if (!this.ambient) {
      this.buildAmbientGraph(ctx);
    }

    const graph = this.ambient;
    if (!graph) return;

    if (graph.stopTimer !== null) {
      window.clearTimeout(graph.stopTimer);
      graph.stopTimer = null;
    }

    try {
      const now = ctx.currentTime;
      const currentVal = Math.max(0.0001, graph.masterGain.gain.value);
      graph.masterGain.gain.cancelScheduledValues(now);
      graph.masterGain.gain.setValueAtTime(currentVal, now);
      graph.masterGain.gain.linearRampToValueAtTime(
        clampedTarget,
        now + Math.max(0.15, fadeDurationSec)
      );
      if (graph.chimeTimer === null) {
        this.scheduleNextFeltChime(ctx, graph);
      }
    } catch {
      // Ignore audio scheduling errors in restricted browsers
    }
  }

  public stopAmbient(fadeDurationSec = 1.2): void {
    this.syncAmbientState(0, fadeDurationSec);
  }

  private buildAmbientGraph(ctx: AudioContext): void {
    try {
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.connect(ctx.destination);

      // Layer 1: Warm architectural gallery room tone (looping pink/brown filtered air)
      const noiseDuration = 6;
      const sampleRate = ctx.sampleRate;
      const bufferLen = Math.floor(sampleRate * noiseDuration);
      const noiseBuffer = ctx.createBuffer(2, bufferLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = noiseBuffer.getChannelData(ch);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferLen; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          // Crossfade loop seam cleanly over final 1024 samples
          const sample = (b0 + b1 + b2) * 0.14;
          data[i] = sample;
        }
        const seam = Math.min(2048, Math.floor(bufferLen / 8));
        for (let i = 0; i < seam; i++) {
          const t = i / seam;
          data[bufferLen - seam + i] =
            data[bufferLen - seam + i] * (1 - t) + data[i] * t;
        }
      }

      const roomSource = ctx.createBufferSource();
      roomSource.buffer = noiseBuffer;
      roomSource.loop = true;

      const roomHighpass = ctx.createBiquadFilter();
      roomHighpass.type = 'highpass';
      roomHighpass.frequency.value = 55;

      const roomLowpass = ctx.createBiquadFilter();
      roomLowpass.type = 'lowpass';
      roomLowpass.frequency.value = 340;
      roomLowpass.Q.value = 0.5;

      const roomGain = ctx.createGain();
      roomGain.gain.value = 0.24;

      const roomLfo = ctx.createOscillator();
      const roomLfoGain = ctx.createGain();
      roomLfo.type = 'sine';
      roomLfo.frequency.value = 0.055;
      roomLfoGain.gain.value = 55;
      roomLfo.connect(roomLfoGain);
      roomLfoGain.connect(roomLowpass.frequency);

      roomSource.connect(roomHighpass);
      roomHighpass.connect(roomLowpass);
      roomLowpass.connect(roomGain);
      roomGain.connect(masterGain);

      roomSource.start(now);
      roomLfo.start(now);

      // Layer 2: Soft breathing open D-major-9th architectural resonance bed
      const chordVoices = [
        { freq: 146.83, baseGain: 0.16, lfoHz: 0.043, depth: 0.04 }, // D3
        { freq: 220.0, baseGain: 0.11, lfoHz: 0.061, depth: 0.035 }, // A3
        { freq: 329.63, baseGain: 0.075, lfoHz: 0.077, depth: 0.025 }, // E4
        { freq: 369.99, baseGain: 0.055, lfoHz: 0.051, depth: 0.02 }, // F#4
      ];

      const bedFilter = ctx.createBiquadFilter();
      bedFilter.type = 'lowpass';
      bedFilter.frequency.value = 560;
      bedFilter.Q.value = 0.6;
      bedFilter.connect(masterGain);

      const harmonicOscs: OscillatorNode[] = [];
      const harmonicLfos: OscillatorNode[] = [];

      for (const voice of chordVoices) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(voice.freq, now);

        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(voice.baseGain, now);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(voice.lfoHz, now);
        lfoGain.gain.setValueAtTime(voice.depth, now);

        lfo.connect(lfoGain);
        lfoGain.connect(voiceGain.gain);

        osc.connect(voiceGain);
        voiceGain.connect(bedFilter);

        osc.start(now);
        lfo.start(now);

        harmonicOscs.push(osc);
        harmonicLfos.push(lfo);
      }

      this.ambient = {
        masterGain,
        roomSource,
        roomLfo,
        harmonicOscs,
        harmonicLfos,
        chimeTimer: null,
        stopTimer: null,
      };
    } catch {
      this.ambient = null;
    }
  }

  /**
   * Layer 3: Sparse, whisper-quiet felt-piano overtone notes drifting every 5.5–10s.
   */
  private scheduleNextFeltChime(ctx: AudioContext, graph: AmbientGraph): void {
    const delayMs = 5500 + Math.floor(Math.random() * 4500);
    graph.chimeTimer = window.setTimeout(() => {
      if (this.ambient !== graph || this.ambientTargetGain <= 0.0005 || !this.enabled) {
        graph.chimeTimer = null;
        return;
      }

      try {
        const now = ctx.currentTime;
        const freq =
          FELT_PALETTE_HZ[Math.floor(Math.random() * FELT_PALETTE_HZ.length)];

        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, now);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.18, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(760, now);
        filter.frequency.exponentialRampToValueAtTime(340, now + 4.4);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.11, now + 0.14);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 4.6);

        osc.connect(filter);
        overtone.connect(overtoneGain);
        overtoneGain.connect(filter);
        filter.connect(env);
        env.connect(graph.masterGain);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 4.7);
        overtone.stop(now + 4.7);
      } catch {
        // Ignore transient scheduling errors
      }

      this.scheduleNextFeltChime(ctx, graph);
    }, delayMs);
  }

  private fadeOutAndTeardown(fadeDurationSec: number): void {
    const graph = this.ambient;
    if (!graph) return;

    if (graph.chimeTimer !== null) {
      window.clearTimeout(graph.chimeTimer);
      graph.chimeTimer = null;
    }

    const ctx = this.ctx;
    const safeFade = Math.max(0.15, fadeDurationSec);

    if (ctx) {
      try {
        const now = ctx.currentTime;
        const currentVal = Math.max(0.0001, graph.masterGain.gain.value);
        graph.masterGain.gain.cancelScheduledValues(now);
        graph.masterGain.gain.setValueAtTime(currentVal, now);
        graph.masterGain.gain.linearRampToValueAtTime(0.0001, now + safeFade);
      } catch {
        // Ignore
      }
    }

    if (graph.stopTimer !== null) {
      window.clearTimeout(graph.stopTimer);
    }

    graph.stopTimer = window.setTimeout(() => {
      if (this.ambient !== graph || this.ambientTargetGain > 0.0005) return;
      this.teardownGraph(graph);
      this.ambient = null;
    }, Math.ceil((safeFade + 0.12) * 1000));
  }

  private teardownGraph(graph: AmbientGraph): void {
    if (graph.chimeTimer !== null) {
      window.clearTimeout(graph.chimeTimer);
    }
    if (graph.stopTimer !== null) {
      window.clearTimeout(graph.stopTimer);
    }
    try {
      graph.roomSource.stop();
      graph.roomLfo.stop();
      for (const osc of graph.harmonicOscs) osc.stop();
      for (const lfo of graph.harmonicLfos) lfo.stop();
      graph.masterGain.disconnect();
    } catch {
      // Already stopped
    }
  }

  /**
   * Soft filtered-noise archival paper rustle for Folio tab turns.
   */
  public playPaperRustle(): void {
    const ctx = this.ensureContext(false);
    if (!ctx) return;

    try {
      const duration = 0.16;
      const sampleRate = ctx.sampleRate;
      const bufferSize = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        const progress = i / bufferSize;
        const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.35);
        data[i] = (Math.random() * 2 - 1) * envelope * 0.45;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1450, ctx.currentTime);
      bandpass.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + duration);
      bandpass.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      source.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch {
      // Ignore audio failures in headless or locked-audio environments
    }
  }

  /**
   * Crisp, ultra-quiet mechanical detent click for filter tabs & controls.
   */
  public playMechanicalClick(): void {
    const ctx = this.ensureContext(false);
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.032);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Ignore audio failures
    }
  }

  /**
   * Warm physical ink-stamp thud for commission dispatch confirmation.
   */
  public playInkStamp(): void {
    const ctx = this.ensureContext(false);
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Low woody thud
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(148, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);

      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);

      // Subtle paper contact burst
      const bufferSize = Math.floor(ctx.sampleRate * 0.06);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.09, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore audio failures
    }
  }
}

export const soundEngine = new MonographSoundEngine();
