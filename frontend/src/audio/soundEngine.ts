import { CharacterId } from '../types/game';

export type MusicTheme =
  | 'menu'
  | 'alphabet-forest'
  | 'number-kingdom'
  | 'maths-cave'
  | 'colour-paradise'
  | 'animal-jungle'
  | 'underwater-world'
  | 'grand-castle'
  | 'victory';

export type SfxName =
  | 'click'
  | 'hover'
  | 'correct'
  | 'excellent'
  | 'wrong'
  | 'tryAgain'
  | 'star'
  | 'levelUnlock'
  | 'missionComplete'
  | 'reward'
  | 'sticker'
  | 'appear'
  | 'jump'
  | 'walk'
  | 'confetti'
  | 'applause'
  | 'mic'
  | 'pickup'
  | 'drop'
  | 'coin'
  | 'boing'
  | 'giggle'
  | 'partyHorn';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private currentTheme: MusicTheme | null = null;
  private lastHoverAt = 0;
  private hasInteracted = false;
  private speakTimer = 0;
  public currentUtter: SpeechSynthesisUtterance | null = null;

  public musicVolume = 0.28;
  public voiceVolume = 0.95;
  public sfxVolume = 0.78;
  public muted = false;
  public voiceEnabled = true;

  private speakingListeners = new Set<(speaking: boolean) => void>();

  public markUserInteraction() {
    if (!this.hasInteracted) {
      this.hasInteracted = true;
      this.ensureContext();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSettings(cfg: {
    music_volume?: number;
    voice_volume?: number;
    sfx_volume?: number;
    muted?: boolean;
    voice_enabled?: boolean;
  }) {
    if (cfg.music_volume !== undefined) this.musicVolume = cfg.music_volume;
    if (cfg.voice_volume !== undefined) this.voiceVolume = cfg.voice_volume;
    if (cfg.sfx_volume !== undefined) this.sfxVolume = cfg.sfx_volume;
    if (cfg.muted !== undefined) this.muted = cfg.muted;
    if (cfg.voice_enabled !== undefined) this.voiceEnabled = cfg.voice_enabled;
    if (this.muted) {
      this.stopSpeech();
    }
  }

  public onSpeakingChange(cb: (speaking: boolean) => void) {
    this.speakingListeners.add(cb);
    return () => this.speakingListeners.delete(cb);
  }

  private notifySpeaking(state: boolean) {
    this.speakingListeners.forEach((cb) => cb(state));
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.15,
    delay = 0,
    freqEnd?: number
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(Math.max(0.001, gainVal), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  public playSfx(name: SfxName) {
    this.markUserInteraction();
    if (this.muted || this.sfxVolume <= 0.01) return;
    const v = this.sfxVolume * 0.28;

    switch (name) {
      case 'click':
        this.playTone(540, 0.08, 'sine', v * 0.9, 0, 760);
        break;
      case 'hover': {
        const now = Date.now();
        if (now - this.lastHoverAt < 180) return;
        this.lastHoverAt = now;
        this.playTone(980, 0.06, 'triangle', v * 0.35, 0, 1240);
        break;
      }
      case 'correct':
        this.playTone(523.25, 0.14, 'triangle', v, 0);
        this.playTone(659.25, 0.18, 'triangle', v, 0.09);
        this.playTone(783.99, 0.28, 'sine', v, 0.18);
        break;
      case 'excellent':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.playTone(f, 0.25, 'triangle', v * 1.1, i * 0.07)
        );
        break;
      case 'wrong':
        this.playTone(300, 0.18, 'sine', v * 0.75, 0, 220);
        break;
      case 'tryAgain':
        this.playTone(392, 0.14, 'triangle', v * 0.7, 0);
        this.playTone(440, 0.2, 'triangle', v * 0.7, 0.12);
        break;
      case 'star':
        this.playTone(880, 0.12, 'sine', v, 0);
        this.playTone(1318.5, 0.24, 'sine', v, 0.07);
        break;
      case 'levelUnlock':
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) =>
          this.playTone(f, 0.22, 'triangle', v, i * 0.065)
        );
        break;
      case 'missionComplete':
        [523.25, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.playTone(f, i === 4 ? 0.55 : 0.16, 'triangle', v * 1.15, i * 0.11)
        );
        break;
      case 'reward':
      case 'sticker':
        this.playTone(698.46, 0.12, 'sine', v, 0);
        this.playTone(880, 0.14, 'sine', v, 0.08);
        this.playTone(1174.66, 0.3, 'triangle', v, 0.16);
        break;
      case 'appear':
        this.playTone(740, 0.14, 'sine', v * 0.7, 0, 1280);
        break;
      case 'jump':
        this.playTone(260, 0.2, 'sine', v * 0.9, 0, 620);
        break;
      case 'walk':
        this.playTone(150, 0.06, 'triangle', v * 0.4, 0, 110);
        break;
      case 'confetti':
        this.playTone(440, 0.1, 'sine', v, 0, 990);
        this.playTone(1046.5, 0.2, 'triangle', v * 0.8, 0.05);
        break;
      case 'applause':
        this.playApplause(v);
        break;
      case 'mic':
        this.playTone(620, 0.1, 'sine', v * 0.8, 0, 880);
        break;
      case 'pickup':
        this.playTone(440, 0.08, 'sine', v * 0.7, 0, 560);
        break;
      case 'drop':
        this.playTone(520, 0.09, 'sine', v * 0.75, 0, 380);
        break;
      case 'coin':
        this.playTone(987.77, 0.08, 'square', v * 0.45, 0);
        this.playTone(1318.51, 0.22, 'triangle', v * 0.95, 0.07);
        break;
      case 'boing':
        this.playTone(210, 0.28, 'sine', v * 1.1, 0, 740);
        this.playTone(680, 0.16, 'triangle', v * 0.7, 0.14, 420);
        break;
      case 'giggle':
        [520, 680, 580, 790, 660, 920].forEach((f, i) =>
          this.playTone(f, 0.09, 'sine', v * 0.85, i * 0.055)
        );
        break;
      case 'partyHorn':
        this.playTone(392, 0.14, 'sawtooth', v * 0.55, 0, 523.25);
        this.playTone(523.25, 0.16, 'sawtooth', v * 0.55, 0.12, 659.25);
        this.playTone(783.99, 0.35, 'triangle', v * 0.95, 0.24, 1046.5);
        break;
    }
  }

  private playApplause(vol: number) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    for (let i = 0; i < 12; i++) {
      const delay = i * 0.065 + (Math.random() * 0.03);
      const bufferSize = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100 + Math.random() * 900;
      const gain = ctx.createGain();
      gain.gain.value = vol * 0.75;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(ctx.currentTime + delay);
    }
  }

  public playAnimalSound(animal: string) {
    if (this.muted) return;
    const v = this.sfxVolume * 0.32;
    const a = animal.toLowerCase();
    if (a.includes('lion')) {
      this.playTone(135, 0.55, 'sawtooth', v * 0.85, 0, 75);
      this.playTone(110, 0.45, 'triangle', v * 0.8, 0.1, 65);
    } else if (a.includes('elephant')) {
      this.playTone(280, 0.25, 'sawtooth', v * 0.7, 0, 620);
      this.playTone(600, 0.35, 'sawtooth', v * 0.7, 0.22, 410);
    } else if (a.includes('cat')) {
      this.playTone(580, 0.22, 'triangle', v, 0, 760);
      this.playTone(740, 0.25, 'triangle', v * 0.9, 0.2, 480);
    } else if (a.includes('dog')) {
      this.playTone(260, 0.12, 'sawtooth', v * 0.75, 0, 390);
      this.playTone(290, 0.14, 'sawtooth', v * 0.75, 0.18, 220);
    } else if (a.includes('cow')) {
      this.playTone(145, 0.65, 'sawtooth', v * 0.7, 0, 120);
    } else if (a.includes('owl')) {
      this.playTone(420, 0.22, 'sine', v, 0, 390);
      this.playTone(400, 0.38, 'sine', v, 0.32, 340);
    } else if (a.includes('dolphin')) {
      [980, 1320, 1180, 1540].forEach((f, i) => this.playTone(f, 0.08, 'sine', v * 0.8, i * 0.07));
    } else if (a.includes('duck')) {
      this.playTone(340, 0.11, 'square', v * 0.45, 0, 290);
      this.playTone(330, 0.13, 'square', v * 0.45, 0.16, 270);
    } else {
      // Bird chirp
      this.playTone(1400, 0.09, 'sine', v * 0.8, 0, 2100);
      this.playTone(1600, 0.09, 'sine', v * 0.8, 0.12, 2300);
    }
  }

  public startMusic(theme: MusicTheme) {
    if (this.currentTheme === theme && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTheme = theme;

    const scales: Record<MusicTheme, number[]> = {
      menu: [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66],
      'alphabet-forest': [293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 329.63],
      'number-kingdom': [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0],
      'maths-cave': [220.0, 261.63, 329.63, 440.0, 493.88, 329.63, 261.63, 246.94],
      'colour-paradise': [329.63, 392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 392.0],
      'animal-jungle': [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63],
      'underwater-world': [246.94, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63],
      'grand-castle': [261.63, 392.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0],
      victory: [523.25, 659.25, 783.99, 1046.5, 783.99, 880.0, 1046.5, 1318.5],
    };

    let step = 0;
    const playStep = () => {
      // Never autoplay music before child's first click/tap!
      if (!this.hasInteracted) return;
      if (!this.muted && this.musicVolume > 0.01 && this.ctx) {
        const notes = scales[theme];
        const freq = notes[step % notes.length];
        this.playTone(freq, 0.52, 'sine', this.musicVolume * 0.085, 0);
        if (step % 4 === 0) {
          this.playTone(freq / 2, 0.9, 'triangle', this.musicVolume * 0.05, 0);
        }
      }
      step += 1;
    };

    this.musicTimer = window.setInterval(playStep, theme === 'underwater-world' ? 750 : 600);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentTheme = null;
  }

  public stopSpeech() {
    window.clearTimeout(this.speakTimer);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.notifySpeaking(false);
  }

  public speak(text: string, character: CharacterId = 'milo', onEnd?: () => void) {
    this.markUserInteraction();
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || this.muted || !this.voiceEnabled) {
      onEnd?.();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.volume = Math.min(1, Math.max(0.1, this.voiceVolume));
      const pitchMap: Record<CharacterId, number> = {
        milo: 1.32,
        isa: 1.28,
        'bibi-bunny': 1.36,
        'tiko-turtle': 0.98,
        'luna-fairy': 1.4,
        'professor-owl': 0.9,
        'captain-splash': 1.15,
        dino: 1.08,
        butterfly: 1.42,
        'flying-star': 1.46,
        'mochi-bear': 1.3,
        'boba-duck': 1.38,
      };
      utter.pitch = pitchMap[character] ?? 1.22;
      utter.rate = character === 'professor-owl' ? 0.94 : 1.03;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Aria') || v.name.includes('Zira')));
      if (preferred) utter.voice = preferred;

      utter.onstart = () => this.notifySpeaking(true);
      utter.onend = () => {
        this.notifySpeaking(false);
        onEnd?.();
      };
      utter.onerror = () => {
        this.notifySpeaking(false);
        onEnd?.();
      };
      this.currentUtter = utter;
      window.clearTimeout(this.speakTimer);
      // Chrome drops speech queued immediately after cancel()
      this.speakTimer = window.setTimeout(() => window.speechSynthesis.speak(utter), 90);
    } catch {
      this.notifySpeaking(false);
      onEnd?.();
    }
  }
}

export const soundEngine = new SoundEngine();
