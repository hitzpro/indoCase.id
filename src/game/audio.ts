import { Howl, Howler } from 'howler';

type SfxName = 'click' | 'found' | 'wrong' | 'star' | 'labComplete' | 'clueUnlock';

const SAMPLE_RATE = 22050;

function encodeWavFromSamples(samples: Float32Array, sampleRate = SAMPLE_RATE): string {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function addTone(
  out: Float32Array,
  startSec: number,
  durSec: number,
  freq: number,
  amp: number,
  wave: 'sine' | 'triangle' | 'bell' = 'sine'
) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i += 1) {
    const idx = startIdx + i;
    if (idx < 0 || idx >= out.length) continue;
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.018);
    const decay = Math.exp((-3.4 * t) / durSec);
    const env = attack * decay;
    let sample = 0;
    if (wave === 'sine') {
      sample = Math.sin(2 * Math.PI * freq * t);
    } else if (wave === 'triangle') {
      sample = (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * freq * t));
    } else {
      sample =
        0.68 * Math.sin(2 * Math.PI * freq * t) +
        0.24 * Math.sin(2 * Math.PI * freq * 2.01 * t) * Math.exp(-6 * t) +
        0.08 * Math.sin(2 * Math.PI * freq * 3.0 * t) * Math.exp(-9 * t);
    }
    out[idx] += sample * env * amp;
  }
}

function synthesizeNoirBgmWav(): string {
  const durationSec = 12.0; // Seamless 4-bar noir loop
  const out = new Float32Array(Math.floor(SAMPLE_RATE * durationSec));

  // Cm9 -> Abmaj7 -> Fm9 -> G7sus4
  const chords = [
    { start: 0.0, notes: [130.81, 155.56, 196.0, 233.08, 293.66], bass: 65.41 },
    { start: 3.0, notes: [103.83, 155.56, 196.0, 246.94, 311.13], bass: 51.91 },
    { start: 6.0, notes: [174.61, 207.65, 261.63, 311.13, 392.0], bass: 87.31 },
    { start: 9.0, notes: [196.0, 261.63, 293.66, 349.23], bass: 98.0 },
  ];

  for (const chord of chords) {
    addTone(out, chord.start, 2.95, chord.bass, 0.16, 'triangle');
    addTone(out, chord.start + 1.5, 1.4, chord.bass * 1.5, 0.08, 'sine');
    for (const n of chord.notes) {
      addTone(out, chord.start, 2.85, n, 0.055, 'sine');
    }
  }

  // Subtle detective bell / gamelan-inspired motif
  const motif = [
    { t: 0.35, f: 523.25 },
    { t: 1.1, f: 466.16 },
    { t: 1.85, f: 392.0 },
    { t: 3.45, f: 466.16 },
    { t: 4.55, f: 622.25 },
    { t: 6.4, f: 587.33 },
    { t: 7.5, f: 523.25 },
    { t: 9.4, f: 493.88 },
    { t: 10.6, f: 392.0 },
  ];
  for (const m of motif) {
    addTone(out, m.t, 1.3, m.f, 0.05, 'bell');
  }

  return encodeWavFromSamples(out);
}

function synthesizeSfxWav(type: SfxName): string {
  if (type === 'click') {
    const out = new Float32Array(Math.floor(SAMPLE_RATE * 0.09));
    addTone(out, 0, 0.07, 680, 0.22, 'triangle');
    addTone(out, 0.01, 0.06, 1020, 0.12, 'sine');
    return encodeWavFromSamples(out);
  }
  if (type === 'found') {
    const out = new Float32Array(Math.floor(SAMPLE_RATE * 0.42));
    addTone(out, 0, 0.22, 659.25, 0.25, 'bell');
    addTone(out, 0.08, 0.3, 987.77, 0.24, 'bell');
    return encodeWavFromSamples(out);
  }
  if (type === 'wrong') {
    const out = new Float32Array(Math.floor(SAMPLE_RATE * 0.24));
    addTone(out, 0, 0.14, 165, 0.25, 'triangle');
    addTone(out, 0.06, 0.16, 130, 0.22, 'triangle');
    return encodeWavFromSamples(out);
  }
  if (type === 'star') {
    const out = new Float32Array(Math.floor(SAMPLE_RATE * 0.75));
    addTone(out, 0.0, 0.28, 523.25, 0.22, 'bell');
    addTone(out, 0.1, 0.32, 659.25, 0.22, 'bell');
    addTone(out, 0.2, 0.38, 783.99, 0.24, 'bell');
    addTone(out, 0.32, 0.42, 1046.5, 0.24, 'bell');
    return encodeWavFromSamples(out);
  }
  if (type === 'labComplete') {
    const out = new Float32Array(Math.floor(SAMPLE_RATE * 0.55));
    addTone(out, 0.0, 0.14, 880, 0.2, 'sine');
    addTone(out, 0.12, 0.38, 1174.66, 0.24, 'bell');
    return encodeWavFromSamples(out);
  }
  // clueUnlock
  const out = new Float32Array(Math.floor(SAMPLE_RATE * 0.9));
  addTone(out, 0.0, 0.65, 261.63, 0.2, 'sine');
  addTone(out, 0.08, 0.65, 311.13, 0.2, 'sine');
  addTone(out, 0.16, 0.72, 392.0, 0.22, 'bell');
  addTone(out, 0.28, 0.6, 587.33, 0.2, 'bell');
  return encodeWavFromSamples(out);
}

class GameAudioEngine {
  private initialized = false;
  private muted = false;
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};

  unlockAndStart(): void {
    if (this.initialized) {
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.initialized = true;

    const bgmUri = synthesizeNoirBgmWav();
    this.bgm = new Howl({
      src: [bgmUri],
      format: ['wav'],
      loop: true,
      volume: 0.28,
    });

    const names: SfxName[] = ['click', 'found', 'wrong', 'star', 'labComplete', 'clueUnlock'];
    for (const name of names) {
      this.sfx[name] = new Howl({
        src: [synthesizeSfxWav(name)],
        format: ['wav'],
        volume: name === 'click' ? 0.32 : 0.45,
      });
    }

    if (!this.muted) {
      this.bgm.play();
    }
  }

  playSfx(name: SfxName, rate = 1): void {
    if (!this.initialized || this.muted) return;
    const sound = this.sfx[name];
    if (!sound) return;
    const id = sound.play();
    if (rate !== 1) {
      sound.rate(rate, id);
    }
  }

  setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(mute);
    if (!mute && this.initialized && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }
}

export const gameAudio = new GameAudioEngine();
