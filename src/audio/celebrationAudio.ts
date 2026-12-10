import { mediaVault } from "../utils/mediaVault";

const AUDIO_ASSETS = {
  count5: "./assets/audio/count-5.mp3",
  count4: "./assets/audio/count-4.mp3",
  count3: "./assets/audio/count-3.mp3",
  count2: "./assets/audio/count-2.mp3",
  count1: "./assets/audio/count-1.mp3",
  yayCrowd: "./assets/audio/yay-crowd.mp3",
  flipTick: "./assets/audio/flip-tick.wav",
  popper1: "./assets/audio/popper-1.wav",
  popper2: "./assets/audio/popper-2.wav",
  popper3: "./assets/audio/popper-3.wav",
} as const;

const BGM_ASSETS = {
  wishes: "./assets/audio/bgm-wishes.mp3",
  memories: "./assets/audio/bgm-memories.mp3",
} as const;

export type BgmTrackId = "none" | keyof typeof BGM_ASSETS;
type MusicKey = keyof typeof BGM_ASSETS;

const MUSIC_BASE_GAIN = 0.34;
const MUSIC_DUCK_GAIN = 0.045;

interface MusicChannel {
  el: HTMLAudioElement;
  gainNode: GainNode | null;
  sourceWired: boolean;
  gainValue: number;
  targetGain: number;
}

type AssetKey = keyof typeof AUDIO_ASSETS;

function trimLeadingSilence(ctx: AudioContext, buffer: AudioBuffer, threshold = 0.014): AudioBuffer {
  const ch0 = buffer.getChannelData(0);
  let onset = 0;
  for (let i = 0; i < ch0.length; i += 1) {
    if (Math.abs(ch0[i]) >= threshold) {
      onset = i;
      break;
    }
  }
  const leadInSamples = Math.floor(buffer.sampleRate * 0.008);
  const startSample = Math.max(0, onset - leadInSamples);
  if (startSample <= leadInSamples * 2) return buffer;

  const trimmedLen = Math.max(1, buffer.length - startSample);
  const trimmed = ctx.createBuffer(buffer.numberOfChannels, trimmedLen, buffer.sampleRate);
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    trimmed.copyToChannel(buffer.getChannelData(ch).subarray(startSample), ch);
  }
  return trimmed;
}

class CelebrationAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private blocked = false;
  private unlockAttached = false;
  private visibilityAttached = false;
  private preloadStarted = false;
  private buffers = new Map<AssetKey, AudioBuffer>();
  private loading = new Map<AssetKey, Promise<AudioBuffer | null>>();
  private blockedListeners = new Set<(blocked: boolean) => void>();

  private bgmChannels = new Map<MusicKey, MusicChannel>();
  private desiredTrack: BgmTrackId = "none";
  private videoDucking = false;
  private tabHidden = false;
  private fadeRafId: number | null = null;
  private lastFadeTs = 0;

  private setBlocked(next: boolean): void {
    if (this.blocked === next) return;
    this.blocked = next;
    this.blockedListeners.forEach((cb) => cb(next));
  }

  subscribeBlocked(listener: (blocked: boolean) => void): () => void {
    this.blockedListeners.add(listener);
    listener(this.blocked);
    return () => {
      this.blockedListeners.delete(listener);
    };
  }

  isBlocked(): boolean {
    return this.blocked;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private tryResumeContext(): AudioContext | null {
    const ctx = this.getAudioContext();
    if (!ctx) return null;
    if (ctx.state === "running") {
      this.setBlocked(false);
      return ctx;
    }
    ctx
      .resume()
      .then(() => {
        if (ctx.state === "running") {
          this.setBlocked(false);
          this.syncMusicTargets(true);
        } else {
          this.setBlocked(true);
        }
      })
      .catch(() => {
        this.setBlocked(true);
      });
    return ctx;
  }

  /**
   * Checks synchronously/quickly whether the browser permits unmuted autoplay on cold load.
   */
  async probeAutoplay(): Promise<boolean> {
    if (!this.enabled) return true;
    const ctx = this.getAudioContext();
    if (!ctx) {
      this.setBlocked(false);
      return true;
    }
    if (ctx.state === "running") {
      this.setBlocked(false);
      return true;
    }
    try {
      await Promise.race([
        ctx.resume(),
        new Promise<void>((resolve) => {
          if (typeof window !== "undefined") {
            window.setTimeout(resolve, 180);
          } else {
            resolve();
          }
        }),
      ]);
    } catch {
      // Blocked state handled cleanly below
    }
    const currentState = ctx.state as AudioContextState;
    const running = currentState === "running";
    this.setBlocked(!running);
    return running;
  }

  private loadAsset(key: AssetKey): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(key);
    if (cached) return Promise.resolve(cached);

    const existing = this.loading.get(key);
    if (existing) return existing;

    const ctx = this.getAudioContext();
    if (!ctx) return Promise.resolve(null);

    const isVoice = key.startsWith("count") || key.startsWith("yay");
    const task = fetch(AUDIO_ASSETS[key])
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
      .then((decoded) => {
        if (!decoded) return null;
        const clean = isVoice ? trimLeadingSilence(ctx, decoded) : decoded;
        this.buffers.set(key, clean);
        return clean;
      })
      .catch(() => null);

    this.loading.set(key, task);
    return task;
  }

  private preloadAll(): void {
    if (this.preloadStarted) return;
    this.preloadStarted = true;
    (Object.keys(AUDIO_ASSETS) as AssetKey[]).forEach((key) => {
      void this.loadAsset(key);
    });
  }

  async preloadCorePack(): Promise<void> {
    this.preloadStarted = true;
    const keys = Object.keys(AUDIO_ASSETS) as AssetKey[];
    await Promise.all(keys.map((key) => this.loadAsset(key)));
  }

  private playBuffer(
    key: AssetKey,
    opts?: { gain?: number; delaySec?: number; playbackRate?: number; pan?: number }
  ): void {
    if (!this.enabled) return;
    const ctx = this.tryResumeContext();
    if (!ctx) return;

    const trigger = (buf: AudioBuffer | null) => {
      if (!buf || !this.enabled) return;
      if (ctx.state !== "running") {
        this.setBlocked(true);
        return;
      }
      this.setBlocked(false);

      const src = ctx.createBufferSource();
      src.buffer = buf;
      if (opts?.playbackRate) {
        src.playbackRate.value = opts.playbackRate;
      }

      const gain = ctx.createGain();
      gain.gain.value = opts?.gain ?? 1;

      src.connect(gain);
      if (opts?.pan !== undefined && typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, opts.pan));
        gain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        gain.connect(ctx.destination);
      }

      const startAt = ctx.currentTime + (opts?.delaySec ?? 0);
      src.start(Math.max(ctx.currentTime, startAt));
    };

    const cached = this.buffers.get(key);
    if (cached) {
      trigger(cached);
    } else {
      void this.loadAsset(key).then(trigger);
    }
  }

  private ensureMusicChannel(key: MusicKey): MusicChannel | null {
    if (typeof window === "undefined") return null;
    const existing = this.bgmChannels.get(key);
    if (existing) return existing;

    const resolvedSrc = mediaVault.resolve(BGM_ASSETS[key]) ?? BGM_ASSETS[key];
    const el = new Audio(resolvedSrc);
    el.loop = true;
    el.preload = "auto";
    el.volume = 1;

    const channel: MusicChannel = {
      el,
      gainNode: null,
      sourceWired: false,
      gainValue: 0,
      targetGain: 0,
    };

    const ctx = this.getAudioContext();
    if (ctx && typeof ctx.createMediaElementSource === "function") {
      try {
        const src = ctx.createMediaElementSource(el);
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(gain);
        gain.connect(ctx.destination);
        channel.gainNode = gain;
        channel.sourceWired = true;
      } catch {
        channel.gainNode = null;
        el.volume = 0;
      }
    } else {
      el.volume = 0;
    }

    this.bgmChannels.set(key, channel);
    return channel;
  }

  private applyChannelGain(channel: MusicChannel, nextGain: number): void {
    const clamped = Math.max(0, Math.min(1, nextGain));
    channel.gainValue = clamped;
    if (channel.gainNode && this.ctx) {
      channel.gainNode.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.035);
    } else {
      channel.el.volume = clamped;
    }
  }

  private scheduleFadeTick(): void {
    if (this.fadeRafId !== null || typeof window === "undefined") return;
    this.lastFadeTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.008, (now - this.lastFadeTs) / 1000));
      this.lastFadeTs = now;

      let anyMoving = false;
      this.bgmChannels.forEach((channel) => {
        const diff = channel.targetGain - channel.gainValue;
        if (Math.abs(diff) <= 0.003) {
          if (channel.gainValue !== channel.targetGain) {
            this.applyChannelGain(channel, channel.targetGain);
          }
          if (channel.targetGain === 0 && !channel.el.paused) {
            channel.el.pause();
          }
          return;
        }

        anyMoving = true;
        // Duck down promptly for unmuted memory videos; crossfade smoothly across sections
        const rate = diff < 0 && this.videoDucking ? 1.4 : 0.28;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), rate * dt);
        this.applyChannelGain(channel, channel.gainValue + step);
      });

      if (anyMoving) {
        this.fadeRafId = window.requestAnimationFrame(tick);
      } else {
        this.fadeRafId = null;
      }
    };

    this.fadeRafId = window.requestAnimationFrame(tick);
  }

  private syncMusicTargets(attemptPlay = true): void {
    const canPlay = this.enabled && !this.tabHidden && this.desiredTrack !== "none";

    if (canPlay && this.desiredTrack !== "none") {
      this.ensureMusicChannel(this.desiredTrack);
    }

    const keys: MusicKey[] = ["wishes", "memories"];
    keys.forEach((key) => {
      const channel = this.bgmChannels.get(key);
      if (!channel) return;

      const isActive = canPlay && key === this.desiredTrack;
      channel.targetGain = isActive
        ? this.videoDucking
          ? MUSIC_DUCK_GAIN
          : MUSIC_BASE_GAIN
        : 0;

      if (isActive && attemptPlay && channel.el.paused) {
        const ctx = this.tryResumeContext();
        if (ctx && ctx.state === "running") {
          const p = channel.el.play();
          if (p && typeof p.catch === "function") {
            p.then(() => {
              this.setBlocked(false);
            }).catch(() => {
              this.setBlocked(true);
            });
          }
        }
      }
    });

    this.scheduleFadeTick();
  }

  /**
   * Starts sound ON by default, preloads real voice & popper samples, and
   * unlocks immediately if permitted or on first mobile touch/pointer gesture.
   */
  initDefaultOn(): void {
    if (!this.enabled) return;
    this.tryResumeContext();
    this.preloadAll();

    if (!this.visibilityAttached && typeof document !== "undefined") {
      this.visibilityAttached = true;
      this.tabHidden = document.hidden;
      document.addEventListener("visibilitychange", () => {
        this.tabHidden = document.hidden;
        this.syncMusicTargets(!document.hidden);
      });
    }

    if (this.unlockAttached) return;
    this.unlockAttached = true;

    const unlock = () => {
      this.primeMusicChannels();
      const ctx = this.getAudioContext();
      if (!ctx) return;
      if (ctx.state === "running") {
        this.setBlocked(false);
        this.syncMusicTargets(true);
        cleanup();
      } else {
        ctx
          .resume()
          .then(() => {
            if (ctx.state === "running") {
              this.setBlocked(false);
              this.syncMusicTargets(true);
              cleanup();
            }
          })
          .catch(() => {});
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("touchend", unlock);
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
    };

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("touchend", unlock, { passive: true });
    window.addEventListener("click", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }

  private primeMusicChannels(): void {
    const keys: MusicKey[] = ["wishes", "memories"];
    keys.forEach((key) => {
      const channel = this.ensureMusicChannel(key);
      if (!channel) return;
      if (this.desiredTrack === key || !channel.el.paused) return;

      this.applyChannelGain(channel, 0);
      channel.targetGain = 0;
      const p = channel.el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (this.desiredTrack !== key && channel.targetGain === 0) {
            channel.el.pause();
            try {
              channel.el.currentTime = 0;
            } catch {
              // Ignore seek errors before metadata is loaded
            }
          }
        }).catch(() => {});
      }
    });
  }

  async unlockNow(): Promise<void> {
    this.preloadAll();
    this.primeMusicChannels();
    const ctx = this.getAudioContext();
    if (!ctx) return;
    if (ctx.state !== "running") {
      try {
        await ctx.resume();
      } catch {
        // Handled below via blocked check
      }
    }
    const unlocked = ctx.state === "running";
    this.setBlocked(!unlocked);
    if (unlocked) {
      this.syncMusicTargets(true);
    }
  }

  /**
   * Crossfades smoothly between Section 1 / Closing Reprise ("wishes" — Happy Birthday grand piano)
   * and Best Memories ("memories" — Khaabon Ke Parinday flute & guitar).
   */
  setMusicSection(track: BgmTrackId, opts?: { restart?: boolean }): void {
    const changed = this.desiredTrack !== track;
    if (!changed && !opts?.restart) return;
    this.desiredTrack = track;

    if (opts?.restart && track !== "none") {
      const channel = this.ensureMusicChannel(track);
      if (channel) {
        try {
          channel.el.currentTime = 0;
        } catch {
          // Ignore seek errors before audio metadata is ready
        }
      }
    }

    this.syncMusicTargets(true);
  }

  /**
   * Ducks background music quietly whenever an unmuted video memory is playing
   * so real voices & laughs in the video remain crystal clear.
   */
  setVideoDucking(ducked: boolean): void {
    if (this.videoDucking === ducked) return;
    this.videoDucking = ducked;
    this.syncMusicTargets(false);
  }

  /**
   * Plays realistic mechanical flip tick + cheerful kid voice ("Five!" .. "One!").
   */
  playCountdownSecond(secondsLeft: number): void {
    const keyMap: Record<number, AssetKey> = {
      5: "count5",
      4: "count4",
      3: "count3",
      2: "count2",
      1: "count1",
    };
    const voiceKey = keyMap[secondsLeft];
    if (!voiceKey) return;

    this.playBuffer("flipTick", { gain: 0.34, delaySec: 0 });
    this.playBuffer(voiceKey, { gain: 0.96, delaySec: 0.04 });
  }

  /**
   * Plays the silence-trimmed crowd cheer ("Yaaaaay!!") synced right to midnight 00:00:00
   * alongside the opening party popper burst.
   */
  playMidnightCheer(): void {
    this.playBuffer("popper1", { gain: 0.85, delaySec: 0, pan: -0.3 });
    this.playBuffer("yayCrowd", { gain: 0.96, delaySec: 0.01 });
  }

  /**
   * Plays alternating realistic party-popper SFX for looping one-by-one confetti bursts.
   */
  playSinglePopper(cannonIndex: number): void {
    const keys: AssetKey[] = ["popper1", "popper2", "popper3"];
    const key = keys[((cannonIndex % keys.length) + keys.length) % keys.length];
    this.playBuffer(key, { gain: 0.62, delaySec: 0 });
  }

  /**
   * Subtle pop for story/wishes/memories transition confetti showers.
   */
  playSoftPop(): void {
    this.playBuffer("popper3", { gain: 0.38, delaySec: 0 });
  }

  /**
   * Finale slide crowd cheer + celebratory poppers.
   */
  playFinaleCheer(): void {
    this.playBuffer("popper1", { gain: 0.78, delaySec: 0, pan: -0.25 });
    this.playBuffer("yayCrowd", { gain: 0.82, delaySec: 0.04 });
    this.playBuffer("popper2", { gain: 0.72, delaySec: 0.24, pan: 0.25 });
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.tryResumeContext();
      this.preloadAll();
      this.playBuffer("flipTick", { gain: 0.4 });
      this.syncMusicTargets(true);
    } else {
      this.bgmChannels.forEach((channel) => {
        channel.targetGain = 0;
        this.applyChannelGain(channel, 0);
        if (!channel.el.paused) {
          channel.el.pause();
        }
      });
    }
    return this.enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}

export const celebrationAudio = new CelebrationAudioEngine();
