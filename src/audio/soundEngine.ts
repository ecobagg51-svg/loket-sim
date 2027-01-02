import type { FanSpeed, RadioChannelId } from '../types/game';
import { getRadioChannel } from './radioChannels';

/**
 * Engine suara prosedural menggunakan Web Audio API tanpa file audio eksternal.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private exteriorBus: GainNode | null = null;
  private exteriorFilter: BiquadFilterNode | null = null;
  private ambienceGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private fanGain: GainNode | null = null;
  private outdoorGain: GainNode | null = null;
  private radioGain: GainNode | null = null;
  private ambienceStarted = false;
  private rainStarted = false;
  private fanStarted = false;
  private outdoorStarted = false;
  private fanSpeed: FanSpeed = 2;
  private radioTimer: number | null = null;
  private radioStep = 0;
  private radioOn = true;
  private radioVolume = 0.45;
  private radioChannel: RadioChannelId = 'akustik';
  private volume = 0.7;
  private isRaining = false;
  private timeOfDayMinutes = 360;
  private natureTimer: number | null = null;
  private ambienceActive = false;
  private htMuted = false;
  private exteriorMuffled = true;
  private unmuffleTimer: number | null = null;
  private lifecycleBound = false;
  private radioRainBuffer: AudioBuffer | null = null;
  private radioClackBuffer: AudioBuffer | null = null;
  private radioCrackleBuffer: AudioBuffer | null = null;
  private radioBuffersSampleRate = 0;

  private bindLifecycleListeners(): void {
    if (this.lifecycleBound || typeof document === 'undefined' || typeof window === 'undefined') {
      return;
    }
    this.lifecycleBound = true;

    const suspendContext = () => {
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    };

    const resumeIfVisible = () => {
      if (document.visibilityState !== 'visible' || !this.ctx) return;
      const state = this.ctx.state as string;
      if (state === 'suspended' || state === 'interrupted') {
        void this.ctx.resume().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        suspendContext();
      } else {
        resumeIfVisible();
      }
    });
    window.addEventListener('pagehide', suspendContext);
    window.addEventListener('pageshow', resumeIfVisible);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.bindLifecycleListeners();
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.exteriorFilter = this.ctx.createBiquadFilter();
      this.exteriorFilter.type = 'lowpass';
      this.exteriorFilter.frequency.value = this.exteriorMuffled ? 950 : 18000;
      this.exteriorFilter.Q.value = 0.55;
      this.exteriorFilter.connect(this.masterGain);

      this.exteriorBus = this.ctx.createGain();
      this.exteriorBus.gain.value = 1.0;
      this.exteriorBus.connect(this.exteriorFilter);

      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.value = this.radioOn ? this.radioVolume * 0.22 : 0;
      this.radioGain.connect(this.masterGain);
    }
    const state = this.ctx.state as string;
    if (state === 'suspended' || state === 'interrupted') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.ambienceStarted) {
      this.startAmbience();
    }
    if (!this.rainStarted) {
      this.startRainLayer();
    }
    if (!this.fanStarted) {
      this.startFanLayer();
    }
    if (!this.outdoorStarted) {
      this.startOutdoorAmbience();
    }
    if (this.radioOn && this.radioTimer === null) {
      this.startDeskRadioLoop();
    }
    if (this.natureTimer === null) {
      this.startTimeNatureLoop();
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setRadioSettings(on: boolean, vol: number, channel?: RadioChannelId): void {
    this.radioOn = on;
    this.radioVolume = Math.max(0, Math.min(1, vol));
    const channelChanged = channel && channel !== this.radioChannel;
    if (channel) {
      this.radioChannel = channel;
    }
    if (this.radioGain && this.ctx) {
      const target = this.radioOn ? this.radioVolume * 0.22 : 0;
      this.radioGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.1);
    }
    if (channelChanged && this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    if (this.radioOn && this.ctx && this.radioTimer === null) {
      this.startDeskRadioLoop();
    } else if (!this.radioOn && this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }

  public setRadioChannel(channel: RadioChannelId): void {
    this.setRadioSettings(this.radioOn, this.radioVolume, channel);
  }

  public setRainActive(raining: boolean): void {
    this.isRaining = raining;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(raining ? 0.13 : 0.0, this.ctx.currentTime, 0.6);
    }
  }

  public setFanSpeed(speed: FanSpeed): void {
    this.fanSpeed = speed;
    if (this.fanGain && this.ctx) {
      const levels = [0.0, 0.018, 0.036, 0.062];
      const nightBoost = this.timeOfDayMinutes >= 1080 ? 1.18 : 1.0;
      this.fanGain.gain.setTargetAtTime(levels[speed] * nightBoost, this.ctx.currentTime, 0.25);
    }
  }

  public setTimeOfDay(minutesFromMidnight: number): void {
    this.timeOfDayMinutes = minutesFromMidnight;
    if (this.fanGain && this.ctx) {
      const levels = [0.0, 0.018, 0.036, 0.062];
      const nightBoost = minutesFromMidnight >= 1080 ? 1.18 : 1.0;
      this.fanGain.gain.setTargetAtTime(levels[this.fanSpeed] * nightBoost, this.ctx.currentTime, 0.35);
    }
  }

  public setAmbienceActive(active: boolean): void {
    this.ambienceActive = active;
  }

  public setHtMuted(muted: boolean): void {
    this.htMuted = muted;
  }

  public isHtMuted(): boolean {
    return this.htMuted;
  }

  public setExteriorMuffled(muffled: boolean): void {
    this.exteriorMuffled = muffled;
    if (this.exteriorFilter && this.ctx) {
      this.exteriorFilter.frequency.setTargetAtTime(
        muffled ? 950 : 18000,
        this.ctx.currentTime,
        0.25,
      );
    }
  }

  public pulseExteriorOpen(durationMs = 2600): void {
    if (this.unmuffleTimer !== null) {
      window.clearTimeout(this.unmuffleTimer);
      this.unmuffleTimer = null;
    }
    if (this.exteriorFilter && this.ctx) {
      this.exteriorFilter.frequency.setTargetAtTime(16000, this.ctx.currentTime, 0.12);
    }
    this.unmuffleTimer = window.setTimeout(() => {
      this.unmuffleTimer = null;
      if (this.exteriorFilter && this.ctx && this.exteriorMuffled) {
        this.exteriorFilter.frequency.setTargetAtTime(950, this.ctx.currentTime, 0.35);
      }
    }, durationMs);
  }

  public setOutdoorAmbience(outdoor: boolean): void {
    this.setExteriorMuffled(!outdoor);
    if (this.outdoorGain && this.ctx) {
      this.outdoorGain.gain.setTargetAtTime(outdoor ? 0.075 : 0.0, this.ctx.currentTime, 0.45);
    }
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(outdoor ? 0.02 : 0.045, this.ctx.currentTime, 0.45);
    }
  }

  private startTimeNatureLoop(): void {
    if (this.natureTimer !== null) return;
    this.natureTimer = window.setInterval(() => {
      if (!this.ambienceActive || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
        return;
      }
      if (this.isRaining) return;
      const mins = this.timeOfDayMinutes;
      const now = this.ctx.currentTime;

      if (mins < 570) {
        // Pagi: kicau burung halus 2-3 nada lembut
        if (Math.random() < 0.65) {
          const base = 1850 + Math.random() * 550;
          [0, 0.14].forEach((off, idx) => {
            if (!this.ctx || !this.masterGain) return;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(base + idx * 240, now + off);
            osc.frequency.exponentialRampToValueAtTime(base + 420 + idx * 140, now + off + 0.08);
            g.gain.setValueAtTime(0.001, now + off);
            g.gain.linearRampToValueAtTime(0.02, now + off + 0.015);
            g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
            osc.connect(g);
            g.connect(this.exteriorBus ?? this.masterGain);
            osc.start(now + off);
            osc.stop(now + off + 0.12);
          });
        }
      } else if (mins >= 1080) {
        // Malam: jangkrik halus atau sesekali klakson kendaraan jauh
        const roll = Math.random();
        if (roll < 0.62) {
          for (let i = 0; i < 4; i += 1) {
            const off = i * 0.065;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(4150 + (i % 2) * 140, now + off);
            g.gain.setValueAtTime(0.001, now + off);
            g.gain.linearRampToValueAtTime(0.012, now + off + 0.01);
            g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.045);
            osc.connect(g);
            g.connect(this.exteriorBus ?? this.masterGain);
            osc.start(now + off);
            osc.stop(now + off + 0.05);
          }
        } else if (roll < 0.78) {
          const osc = this.ctx.createOscillator();
          const lp = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(340, now);
          lp.type = 'lowpass';
          lp.frequency.value = 640;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.014, now + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(lp);
          lp.connect(g);
          g.connect(this.exteriorBus ?? this.masterGain);
          osc.start(now);
          osc.stop(now + 0.26);
        }
      }
    }, 5200);
  }

  private startOutdoorAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.outdoorStarted) return;
    this.outdoorStarted = true;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.015 * white) / 1.015;
      data[i] = last * 1.9;
    }
    const breeze = ctx.createBufferSource();
    breeze.buffer = buffer;
    breeze.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 540;
    filter.Q.value = 0.6;
    this.outdoorGain = ctx.createGain();
    this.outdoorGain.gain.value = 0.0;
    breeze.connect(filter);
    filter.connect(this.outdoorGain);
    this.outdoorGain.connect(this.exteriorBus ?? this.masterGain);
    breeze.start();
  }

  private startAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.ambienceStarted) return;
    this.ambienceStarted = true;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    this.ambienceGain = ctx.createGain();
    this.ambienceGain.gain.value = 0.045;

    noise.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.exteriorBus ?? this.masterGain);
    noise.start();
  }

  /** Lapisan suara hujan lembut prosedural */
  private startRainLayer(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.rainStarted) return;
    this.rainStarted = true;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.08) * 1.4;
    }

    const rain = ctx.createBufferSource();
    rain.buffer = buffer;
    rain.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.5;

    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = this.isRaining ? 0.13 : 0.0;

    rain.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.exteriorBus ?? this.masterGain);
    rain.start();
  }

  /** Lapisan deru kipas angin dinding lembut sesuai kecepatan 0..3 */
  private startFanLayer(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.fanStarted) return;
    this.fanStarted = true;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 1.9;
    }

    const fan = ctx.createBufferSource();
    fan.buffer = buffer;
    fan.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const levels = [0.0, 0.018, 0.036, 0.062];
    this.fanGain = ctx.createGain();
    this.fanGain.gain.value = levels[this.fanSpeed];

    fan.connect(filter);
    filter.connect(this.fanGain);
    this.fanGain.connect(this.masterGain);
    fan.start();
  }

  private ensureRadioBuffers(ctx: AudioContext): void {
    if (
      this.radioBuffersSampleRate === ctx.sampleRate &&
      this.radioRainBuffer &&
      this.radioClackBuffer &&
      this.radioCrackleBuffer
    ) {
      return;
    }
    this.radioBuffersSampleRate = ctx.sampleRate;

    const rainLen = Math.floor(ctx.sampleRate * 0.42);
    const rainBuf = ctx.createBuffer(1, rainLen, ctx.sampleRate);
    const rd = rainBuf.getChannelData(0);
    for (let i = 0; i < rainLen; i += 1) {
      const env = Math.sin((i / rainLen) * Math.PI);
      rd[i] = (Math.random() * 2 - 1) * env * 0.36;
    }
    this.radioRainBuffer = rainBuf;

    const clackLen = Math.floor(ctx.sampleRate * 0.055);
    const clackBuf = ctx.createBuffer(1, clackLen, ctx.sampleRate);
    const cd = clackBuf.getChannelData(0);
    for (let i = 0; i < clackLen; i += 1) {
      cd[i] = (Math.random() * 2 - 1) * Math.exp((-i / clackLen) * 5.2);
    }
    this.radioClackBuffer = clackBuf;

    const crackleLen = Math.floor(ctx.sampleRate * 0.045);
    const crackleBuf = ctx.createBuffer(1, crackleLen, ctx.sampleRate);
    const vd = crackleBuf.getChannelData(0);
    for (let i = 0; i < crackleLen; i += 1) {
      vd[i] = (Math.random() * 2 - 1) * (1 - i / crackleLen) * 0.22;
    }
    this.radioCrackleBuffer = crackleBuf;
  }

  /** Alunan musik prosedural 3 channel + 1 mode ambient kereta & hujan untuk radio meja mini */
  private startDeskRadioLoop(): void {
    if (this.radioTimer !== null) return;
    const preset = getRadioChannel(this.radioChannel);
    this.radioTimer = window.setInterval(() => {
      if (!this.radioOn || !this.ctx || !this.radioGain || this.ctx.state !== 'running') return;
      this.ensureRadioBuffers(this.ctx);
      const now = this.ctx.currentTime;

      if (preset.isAmbientOnly) {
        // Gentle continuous soft rain bed burst (overlaps smoothly every 360ms)
        const rainSrc = this.ctx.createBufferSource();
        rainSrc.buffer = this.radioRainBuffer;
        const rainBp = this.ctx.createBiquadFilter();
        rainBp.type = 'bandpass';
        rainBp.frequency.value = 1150;
        rainBp.Q.value = 0.55;
        const rainGain = this.ctx.createGain();
        rainGain.gain.value = 0.14;
        rainSrc.connect(rainBp);
        rainBp.connect(rainGain);
        rainGain.connect(this.radioGain);
        rainSrc.start(now);

        // Rhythmic distant rail clack-clack (jegleg-jegleg) with no musical pitch melody
        const beat = this.radioStep % 4;
        if (beat === 0 || beat === 1) {
          const clackSrc = this.ctx.createBufferSource();
          clackSrc.buffer = this.radioClackBuffer;
          const clackLp = this.ctx.createBiquadFilter();
          clackLp.type = 'lowpass';
          clackLp.frequency.value = beat === 0 ? 340 : 275;
          const clackGain = this.ctx.createGain();
          clackGain.gain.value = beat === 0 ? 0.32 : 0.24;
          clackSrc.connect(clackLp);
          clackLp.connect(clackGain);
          clackGain.connect(this.radioGain);
          clackSrc.start(now + (beat === 0 ? 0.0 : 0.08));
        }

        this.radioStep += 1;
        return;
      }

      const chordIdx = Math.floor(this.radioStep / 4) % preset.chords.length;
      const noteIdx = this.radioStep % 4;
      const freq = preset.chords[chordIdx][noteIdx];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = preset.oscType;
      osc.frequency.setValueAtTime(freq, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = preset.filterHz;

      const peak =
        preset.id === 'lofi_rain'
          ? noteIdx === 0
            ? 0.34
            : 0.22
          : preset.id === 'keroncong'
            ? noteIdx % 2 === 0
              ? 0.32
              : 0.24
            : noteIdx === 0
              ? 0.42
              : 0.28;

      const dur = preset.id === 'keroncong' ? 0.42 : preset.id === 'lofi_rain' ? 1.15 : 0.92;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.radioGain);
      osc.start(now);
      osc.stop(now + dur + 0.04);

      // Subtle vinyl/rain crackle layer on Lo-Fi Hujan
      if (preset.withRainTexture && this.radioStep % 2 === 0 && this.radioCrackleBuffer) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.radioCrackleBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 1800;
        const ng = this.ctx.createGain();
        ng.gain.value = 0.08;
        n.connect(hp);
        hp.connect(ng);
        ng.connect(this.radioGain);
        n.start(now + 0.12);
      }

      this.radioStep += 1;
    }, preset.intervalMs);
  }

  /** Bunyi bel stasiun klasik tiga nada (ding-dong) */
  public playStationBell(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.24);
      gain.gain.setValueAtTime(0.001, now + idx * 0.24);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.24 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.24 + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.24);
      osc.stop(now + idx * 0.24 + 0.6);
    });
  }

  /** Bunyi radio HT "krek-krek" + beep singkat (menghormati mode senyap HT) */
  public playHtChirp(): void {
    if (this.htMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Short static squelch burst
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2100;
    const nGain = ctx.createGain();
    nGain.gain.value = 0.09;
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);

    // Classic two-tone radio roger beep
    [1200, 1520].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + 0.07 + idx * 0.055);
      g.gain.setValueAtTime(0.04, now + 0.07 + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12 + idx * 0.055);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + 0.07 + idx * 0.055);
      osc.stop(now + 0.13 + idx * 0.055);
    });
  }

  /** Pengumuman pengeras suara mikrofon (ding-dong empat nada hangat + buka muffler sementara) */
  public playPaAnnouncement(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.pulseExteriorOpen(2600);
    const now = ctx.currentTime;
    const chime = [523.25, 659.25, 587.33, 392.0]; // C5 E5 D5 G4
    chime.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.22);
      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.48);
    });
  }

  /** Suara menyeruput kopi hangat / istirahat singkat */
  public playCoffeeSip(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.38);
    });
  }

  /** Klik tombol lembut */
  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Bunyi printer tiket thermal/dot-matrix */
  public playTicketPrint(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i += 1) {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400 + (i % 2) * 260, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.05);
    }
  }

  /** Bunyi stempel meja "ceklek" */
  public playStamp(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(165, now);
    thud.frequency.exponentialRampToValueAtTime(55, now + 0.08);
    thudGain.gain.setValueAtTime(0.28, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    thud.connect(thudGain);
    thudGain.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.1);

    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(980, now + 0.035);
    click.frequency.exponentialRampToValueAtTime(320, now + 0.075);
    clickGain.gain.setValueAtTime(0.06, now + 0.035);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    click.connect(clickGain);
    clickGain.connect(this.masterGain);
    click.start(now + 0.035);
    click.stop(now + 0.085);
  }

  /** Chime pembayaran QRIS masuk */
  public playQrisPaid(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const freqs = [880, 1174.66];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.12);
      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.12 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.38);
    });
  }

  /** Suara laci uang dibuka / uang logam & kertas */
  public playCashDrawer(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);

    const coin = ctx.createOscillator();
    const coinGain = ctx.createGain();
    coin.type = 'sine';
    coin.frequency.setValueAtTime(2400, now + 0.04);
    coinGain.gain.setValueAtTime(0.05, now + 0.04);
    coinGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    coin.connect(coinGain);
    coinGain.connect(this.masterGain);
    coin.start(now + 0.04);
    coin.stop(now + 0.2);
  }

  /** Nada ramah selesai melayani penumpang */
  public playComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const freqs = [587.33, 739.99, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.075);
      gain.gain.setValueAtTime(0.001, now + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.075 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.3);
    });
  }

  /** Bunyi klik sakelar lampu darurat / gangguan listrik singkat */
  public playEmergencySwitch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 440 : 210, now + offset);
      osc.frequency.exponentialRampToValueAtTime(95, now + offset + 0.06);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.075);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  /** Bunyi klik halus tombol senter sinar UV */
  public playUvClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Bunyi usapan kain lap kaca lembut */
  public playGlassWipe(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.linearRampToValueAtTime(2400, now + 0.26);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.value = 0.085;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  /** Bunyi sapu tipis / sapaan petugas kebersihan */
  public playBroomSweep(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  /** Suara mengeong lembut kucing stasiun */
  public playCatMeow(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.34);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /** Bunyi goresan pena tanda tangan paket kurir */
  public playSignPackage(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.12].forEach((offset, idx) => {
      const len = Math.floor(ctx.sampleRate * 0.11);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.35;
      }
      const n = ctx.createBufferSource();
      n.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = idx === 0 ? 1800 : 2200;
      const g = ctx.createGain();
      g.gain.value = 0.055;
      n.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      n.start(now + offset);
    });
  }

  /** Notifikasi lembut ulasan / rating penumpang baru */
  public playReviewPing(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [659.25, 880, 1046.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);
      g.gain.setValueAtTime(0.001, now + idx * 0.07);
      g.gain.linearRampToValueAtTime(0.07, now + idx * 0.07 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.3);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.32);
    });
  }

  /** Bunyi kunyah lembut untuk camilan meja (gorengan/roti) */
  public playSnackCrunch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4) * 0.45;
      }
      const n = ctx.createBufferSource();
      n.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1250;
      filter.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.value = 0.09;
      n.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      n.start(now + offset);
    });
  }

  /** Bunyi rana kamera snapshot album foto */
  public playCameraShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    }
    const n = ctx.createBufferSource();
    n.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1600;
    const g = ctx.createGain();
    g.gain.value = 0.14;
    n.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    n.start(now);

    const beep = ctx.createOscillator();
    const bg = ctx.createGain();
    beep.type = 'sine';
    beep.frequency.setValueAtTime(1100, now + 0.05);
    bg.gain.setValueAtTime(0.001, now + 0.05);
    bg.gain.exponentialRampToValueAtTime(0.04, now + 0.06);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    beep.connect(bg);
    bg.connect(this.masterGain);
    beep.start(now + 0.05);
    beep.stop(now + 0.13);
  }

  /** Bunyi gagang & pintu kayu terbuka lembut */
  public playDoorOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const latch = ctx.createOscillator();
    const lg = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(340, now);
    latch.frequency.exponentialRampToValueAtTime(140, now + 0.08);
    lg.gain.setValueAtTime(0.11, now);
    lg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    latch.connect(lg);
    lg.connect(this.masterGain);
    latch.start(now);
    latch.stop(now + 0.1);

    const creak = ctx.createOscillator();
    const cg = ctx.createGain();
    creak.type = 'sine';
    creak.frequency.setValueAtTime(190, now + 0.08);
    creak.frequency.linearRampToValueAtTime(245, now + 0.28);
    cg.gain.setValueAtTime(0.001, now + 0.08);
    cg.gain.linearRampToValueAtTime(0.055, now + 0.14);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    creak.connect(cg);
    cg.connect(this.masterGain);
    creak.start(now + 0.08);
    creak.stop(now + 0.36);
  }

  /** Bunyi langkah kaki pelan saat berjalan di selasar stasiun */
  public playFootstep(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115 + Math.random() * 20, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Bunyi lembaran koran / kertas meja dibalik */
  public playPaperRustle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.38;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1900;
    filter.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.value = 0.065;
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }

  /** Efek suara klak mekanik halus saat papan jadwal Split-Flap berganti */
  public playFlapTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.025);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1450 + Math.random() * 220;
    filter.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.value = 0.042;
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }

  /**
   * Sekuens suara berlapis keberangkatan kereta:
   * 1) Chime singkat, 2) Peluit kondektur 2 nada (pendek-panjang),
   * 3) Deru roda rel lembut menjauh (fade out).
   */
  public playTrainDepartureSequence(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Brief station departure chime
    [659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.001, now + idx * 0.16);
      gain.gain.linearRampToValueAtTime(0.065, now + idx * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.34);
      osc.connect(gain);
      gain.connect((this.exteriorBus ?? this.masterGain)!);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.36);
    });

    // 2. Local conductor whistle (short + long gentle harmonic pea-whistle)
    const whistleSegments = [
      { start: 0.42, dur: 0.18 },
      { start: 0.72, dur: 0.78 },
    ];
    whistleSegments.forEach(({ start, dur }) => {
      const t0 = now + start;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(2150, t0);
      osc2.frequency.setValueAtTime(2220, t0);
      // Subtle trill LFO for natural pea whistle texture
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 28;
      lfoG.gain.value = 35;
      lfo.connect(lfoG);
      lfoG.connect(osc1.frequency);

      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.032, t0 + 0.03);
      g.gain.setValueAtTime(0.028, t0 + dur - 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      osc1.connect(g);
      osc2.connect(g);
      g.connect((this.exteriorBus ?? this.masterGain)!);
      lfo.start(t0);
      osc1.start(t0);
      osc2.start(t0);
      lfo.stop(t0 + dur + 0.03);
      osc1.stop(t0 + dur + 0.03);
      osc2.stop(t0 + dur + 0.03);
    });

    // 3. Soft receding rail wheel clack & rumble (fade out)
    const rumbleDur = 3.2;
    const len = Math.floor(ctx.sampleRate * rumbleDur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / ctx.sampleRate;
      const white = Math.random() * 2 - 1;
      prev = (prev + 0.05 * white) / 1.05;
      const clack = Math.pow(Math.abs(Math.sin(t * 7.5)), 8) * 0.45;
      data[i] = (prev * 2.2 + white * clack * 0.14);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now + 0.9);
    lp.frequency.exponentialRampToValueAtTime(160, now + 0.9 + rumbleDur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now + 0.9);
    ng.gain.linearRampToValueAtTime(0.085, now + 1.45);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.9 + rumbleDur);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(this.exteriorBus ?? this.masterGain);
    noise.start(now + 0.9);
  }

  /** Suara kertas gagal cetak diremas lalu dilempar ke tempat sampah */
  public playPaperCrumple(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.09, 0.19].forEach((offset, idx) => {
      const dur = idx === 2 ? 0.08 : 0.07;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.75;
      }
      const n = ctx.createBufferSource();
      n.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1750 + idx * 380;
      bp.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.value = idx === 2 ? 0.075 : 0.11;
      n.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain!);
      n.start(now + offset);
    });
  }

  /** Suara menuang air panas dari termos diikuti denting sendok "ting-ting" */
  public playPourAndStir(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Gentle hot water pour
    const len = Math.floor(ctx.sampleRate * 0.52);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      const env = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1;
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const pour = ctx.createBufferSource();
    pour.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.linearRampToValueAtTime(1150, now + 0.5);
    bp.Q.value = 1.8;
    const pg = ctx.createGain();
    pg.gain.value = 0.085;
    pour.connect(bp);
    bp.connect(pg);
    pg.connect(this.masterGain);
    pour.start(now);

    // Spoon stirring ceramic cup "ting-ting"
    [0.56, 0.72, 0.89].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2280 + (idx % 2) * 260, now + offset);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.065, now + offset + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  /** Suara kertas ditumpuk & karet gelang diikat */
  public playRubberBandSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    this.playPaperRustle();

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
    g.gain.setValueAtTime(0.001, now + 0.11);
    g.gain.linearRampToValueAtTime(0.14, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now + 0.11);
    osc.stop(now + 0.21);
  }

  /** Bunyi "cekrek" sakelar lampu neon dinding fisik */
  public playWallSwitch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1240, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.032);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /** Klakson sapaan pendek & hangat dari masinis/kondektur */
  public playTrainWaveHorn(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [
      { offset: 0, dur: 0.2 },
      { offset: 0.28, dur: 0.24 },
    ].forEach(({ offset, dur }) => {
      [293.66, 369.99].forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const lp = ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + offset);
        lp.type = 'lowpass';
        lp.frequency.value = 920;
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.036, now + offset + 0.03);
        g.gain.setValueAtTime(0.03, now + offset + dur - 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect((this.exteriorBus ?? this.masterGain)!);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.03);
      });
    });
  }

  /** Bunyi lembut "tap-tap" saat isi ulang tinta stempel */
  public playInkRefill(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.14, 0.28].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340 + idx * 45, now + offset);
      osc.frequency.exponentialRampToValueAtTime(140, now + offset + 0.065);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.11, now + offset + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.1);
    });
  }

  /** Suara "krincing" logam saat koin Rp500 / Rp1.000 ditaruh di meja kaca */
  public playCoinClink(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [
      { f: 3420, offset: 0, dur: 0.22 },
      { f: 4580, offset: 0.025, dur: 0.18 },
      { f: 3890, offset: 0.09, dur: 0.2 },
    ].forEach(({ f, offset, dur }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + offset);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.055, now + offset + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  }
  /** Chime lembut notifikasi pencairan gaji M-Banking */
  public playSalaryChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      g.gain.setValueAtTime(0.001, now + idx * 0.09);
      g.gain.linearRampToValueAtTime(0.11, now + idx * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.42);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.45);
    });
  }

  /** Bunyi bel meja loket saat memanggil penumpang berikutnya */
  public playQueueBell(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      g.gain.setValueAtTime(0.001, now + idx * 0.14);
      g.gain.linearRampToValueAtTime(0.11, now + idx * 0.14 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.42);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.45);
    });
  }

  /** Bunyi "cetek-cetek" pegas pulpen klik */
  public playPenClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.09].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 1850 : 2150, now + off);
      osc.frequency.exponentialRampToValueAtTime(720, now + off + 0.018);
      g.gain.setValueAtTime(0.055, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.022);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + off);
      osc.stop(now + off + 0.028);
    });
  }

  /** Bunyi mekanik "tik-tok" halus jam dinding / kalender */
  public playClockTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [0, 0.18].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 1120 : 880, now + off);
      osc.frequency.exponentialRampToValueAtTime(320, now + off + 0.025);
      g.gain.setValueAtTime(0.065, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.032);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + off);
      osc.stop(now + off + 0.038);
    });
  }

  /** Bunyi lembut "duk" saat laci uang didorong menutup */
  public playDrawerCloseThud(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.095);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Bunyi derit sangat halus roda kursi saat berpindah sudut kamera */
  public playChairSqueak(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(310, now + 0.09);
    lp.type = 'lowpass';
    lp.frequency.value = 620;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.022, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Bunyi geseran halus tiket/nampan lewat lubang kaca */
  public playTraySlide(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.32;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.linearRampToValueAtTime(1650, now + 0.18);
    const g = ctx.createGain();
    g.gain.value = 0.06;
    noise.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }

  /** Bunyi lembut lembaran uang mendarat di nampan kayu */
  public playCashLand(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1700;
    const g = ctx.createGain();
    g.gain.value = 0.085;
    noise.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }

  /** Bunyi klik penutup kompartemen rol kertas printer */
  public playPrinterSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Deru roda rel & klakson jauh pelan saat kereta melintas di belakang stasiun (mode istirahat luar) */
  public playOutdoorPassingTrain(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const targetBus = this.exteriorBus ?? this.masterGain;

    // 1. Soft distant two-tone diesel/KRD horn
    [
      { offset: 0.25, dur: 0.36 },
      { offset: 0.78, dur: 0.54 },
    ].forEach(({ offset, dur }) => {
      [277.18, 349.23].forEach((freq) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + offset);
        lp.type = 'lowpass';
        lp.frequency.value = 760;
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.028, now + offset + 0.06);
        g.gain.setValueAtTime(0.024, now + offset + dur - 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(targetBus);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.04);
      });
    });

    // 2. Rhythmic steel rail wheel clack + bogie pass swell & fade (~5.2s)
    const dur = 5.2;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lpState = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / ctx.sampleRate;
      const white = Math.random() * 2 - 1;
      lpState = (lpState + 0.045 * white) / 1.045;
      // Double-beat rail joint cadence ("da-dum ... da-dum")
      const beatA = Math.pow(Math.abs(Math.sin(t * 5.2)), 14);
      const beatB = Math.pow(Math.abs(Math.sin(t * 5.2 + 0.55)), 14);
      const clack = (beatA + beatB * 0.75) * 0.42;
      data[i] = lpState * 2.1 + white * clack * 0.12;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, now);
    lp.frequency.linearRampToValueAtTime(520, now + 2.4);
    lp.frequency.exponentialRampToValueAtTime(170, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.082, now + 2.2);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(targetBus);
    noise.start(now);
  }

  /** Ketukan sendok ke mangkuk keramik bakso ("ting-ting-ting") khas gerobak stasiun */
  public playBaksoBowlTing(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const targetBus = this.exteriorBus ?? this.masterGain;

    // 3 successive melodic high-frequency ceramic strikes
    const hits = [0.0, 0.14, 0.29];
    const freqs = [2840, 2860, 2840];
    hits.forEach((offset, idx) => {
      const strikeTime = now + offset;
      // Primary sine resonance
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[idx], strikeTime);

      gain.gain.setValueAtTime(0.001, strikeTime);
      gain.gain.linearRampToValueAtTime(0.12, strikeTime + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0005, strikeTime + 0.22);

      // Metallic high overtone harmonic
      const overtone = ctx.createOscillator();
      const overGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freqs[idx] * 2.38, strikeTime);
      overGain.gain.setValueAtTime(0.001, strikeTime);
      overGain.gain.linearRampToValueAtTime(0.035, strikeTime + 0.002);
      overGain.gain.exponentialRampToValueAtTime(0.0002, strikeTime + 0.08);

      osc.connect(gain);
      gain.connect(targetBus);
      overtone.connect(overGain);
      overGain.connect(targetBus);

      osc.start(strikeTime);
      osc.stop(strikeTime + 0.24);
      overtone.start(strikeTime);
      overtone.stop(strikeTime + 0.1);
    });
  }

  /** Bunyi koin gemerincing ("krincing") saat memasukkan/menarik receh celengan ayam jago */
  public playCoinKrincing(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Clattering metallic coins
    [
      { delay: 0.0, f: 1980, vol: 0.14 },
      { delay: 0.045, f: 2640, vol: 0.11 },
      { delay: 0.09, f: 2200, vol: 0.13 },
      { delay: 0.14, f: 3120, vol: 0.08 },
    ].forEach(({ delay, f, vol }) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.05, t + 0.08);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.18);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  /** Suara kresek bungkus plastik permen kaca saat diambil */
  public playCandyCrinkle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const dur = 0.24;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const t = i / ctx.sampleRate;
      const grain = Math.random() > 0.82 ? (Math.random() * 2 - 1) * 1.8 : 0;
      const env = Math.sin((t / dur) * Math.PI);
      data[i] = grain * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  /** Bunyi fidgeting lembut / ketukan kecil boneka bobblehead / semboyan mini */
  public playTrinketFidget(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Semilir angin sejuk dari kibasan kipas anyaman bambu */
  public playWindBreeze(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const dur = 0.48;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.7;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(500, now);
    bp.frequency.exponentialRampToValueAtTime(950, now + 0.2);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  /** Suara sayup-sayup kendaraan lewat dari arah jalan raya depan stasiun */
  public playRoadVehiclePass(kind: 'motor' | 'mobil' | 'angkot'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const targetBus = this.exteriorBus ?? this.masterGain;

    const dur = kind === 'motor' ? 1.35 : kind === 'mobil' ? 1.75 : 2.1;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lpState = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      lpState = (lpState + 0.08 * white) / 1.08;
      data[i] = lpState * 1.65;
    }

    // Soft tire/air whoosh with bandpass sweep
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = kind === 'motor' ? 1.6 : 0.9;
    const peakFreq = kind === 'motor' ? 780 : kind === 'mobil' ? 420 : 340;
    bp.frequency.setValueAtTime(peakFreq * 0.72, now);
    bp.frequency.linearRampToValueAtTime(peakFreq, now + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(peakFreq * 0.5, now + dur);

    const whooshGain = ctx.createGain();
    const maxVol = kind === 'motor' ? 0.032 : kind === 'mobil' ? 0.038 : 0.044;
    whooshGain.gain.setValueAtTime(0.0005, now);
    whooshGain.gain.linearRampToValueAtTime(maxVol, now + dur * 0.44);
    whooshGain.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    noise.connect(bp);
    bp.connect(whooshGain);
    whooshGain.connect(targetBus);
    noise.start(now);

    // Subtle distant engine hum with gentle Doppler falloff
    const osc = ctx.createOscillator();
    const oscLp = ctx.createBiquadFilter();
    const oscGain = ctx.createGain();
    osc.type = kind === 'motor' ? 'sawtooth' : 'triangle';
    const baseHz = kind === 'motor' ? 165 : kind === 'mobil' ? 78 : 68;
    osc.frequency.setValueAtTime(baseHz * 1.12, now);
    osc.frequency.linearRampToValueAtTime(baseHz * 1.0, now + dur * 0.48);
    osc.frequency.exponentialRampToValueAtTime(baseHz * 0.78, now + dur);

    oscLp.type = 'lowpass';
    oscLp.frequency.value = kind === 'motor' ? 420 : 210;
    oscGain.gain.setValueAtTime(0.0005, now);
    oscGain.gain.linearRampToValueAtTime(kind === 'motor' ? 0.011 : 0.014, now + dur * 0.45);
    oscGain.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    osc.connect(oscLp);
    oscLp.connect(oscGain);
    oscGain.connect(targetBus);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  /** Efek suara tap/clack kayu lembut saat menaruh, memutar, atau menyimpan pajangan meja */
  public playWoodTap(pitchMul = 1.0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 260 * Math.max(0.7, Math.min(1.5, pitchMul));
    osc.frequency.setValueAtTime(baseFreq * 1.45, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);

    const len = Math.floor(ctx.sampleRate * 0.02);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1150 * pitchMul;
    bp.Q.value = 1.8;
    const ng = ctx.createGain();
    ng.gain.value = 0.055;
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(this.masterGain);
    noise.start(now);
  }
}

export const soundEngine = new SoundEngine();
