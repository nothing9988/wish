import type { BirthdaySlide } from "../config/birthdayConfig";

const CORE_IMAGE_URLS = [
  "./assets/bg/sunlit-wall.jpg",
  "./assets/stickers/hearts.jpg",
  "./assets/stickers/shocked.jpg",
  "./assets/stickers/smile.jpg",
  "./assets/stickers/laugh.jpg",
] as const;

const CORE_AUDIO_URLS = [
  "./assets/audio/bgm-wishes.mp3",
  "./assets/audio/bgm-memories.mp3",
] as const;

const EXTRA_BG_IMAGE_URLS = [
  "./assets/stickers/giggle.jpg",
  "./assets/stickers/teary.jpg",
] as const;

const EXTRA_BG_AUDIO_URLS: readonly string[] = [];

export interface MediaVaultStats {
  coreReady: boolean;
  cachedImages: number;
  totalImages: number;
  cachedVideos: number;
  totalVideos: number;
  cachedAudio: number;
  totalAudio: number;
}

function inferMimeType(url: string): string {
  const clean = url.split("?")[0].toLowerCase();
  if (clean.endsWith(".mp4")) return "video/mp4";
  if (clean.endsWith(".webm")) return "video/webm";
  if (clean.endsWith(".mp3")) return "audio/mpeg";
  if (clean.endsWith(".wav")) return "audio/wav";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

function decodeImage(url: string): Promise<void> {
  if (typeof Image === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });
}

function collectSlideMediaUrls(slide: BirthdaySlide): { images: string[]; videos: string[] } {
  const images: string[] = [];
  const videos: string[] = [];

  if (slide.image) images.push(slide.image);
  if (slide.poster) images.push(slide.poster);
  if (slide.video) videos.push(slide.video);

  if (slide.stack) {
    for (const item of slide.stack) {
      if (item.image) images.push(item.image);
      if (item.poster) images.push(item.poster);
      if (item.video) videos.push(item.video);
    }
  }

  return { images, videos };
}

class MediaVaultManager {
  private blobUrls = new Map<string, string>();
  private inFlight = new Map<string, Promise<string | null>>();
  private failed = new Set<string>();
  private decodedImages = new Set<string>();

  private imageQueue: string[] = [];
  private videoQueue: string[] = [];
  private trackedImages = new Set<string>();
  private trackedVideos = new Set<string>();
  private trackedAudio = new Set<string>();

  private corePromise: Promise<void> | null = null;
  private coreReady = false;
  private bgStarted = false;
  private videoWorkersStarted = false;

  resolve(url: string | undefined): string | undefined {
    if (!url) return url;
    return this.blobUrls.get(url) ?? url;
  }

  private async cacheAsset(url: string, kind: "image" | "video" | "audio"): Promise<string | null> {
    const existing = this.blobUrls.get(url);
    if (existing) {
      if (kind === "image" && !this.decodedImages.has(url)) {
        this.decodedImages.add(url);
        await decodeImage(existing);
      }
      return existing;
    }

    if (this.failed.has(url)) return null;

    const active = this.inFlight.get(url);
    if (active) return active;

    const task = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) {
          this.failed.add(url);
          return null;
        }

        const rawBlob = await res.blob();
        const typedBlob = rawBlob.type
          ? rawBlob
          : new Blob([rawBlob], { type: inferMimeType(url) });

        const objectUrl = URL.createObjectURL(typedBlob);
        this.blobUrls.set(url, objectUrl);

        if (kind === "image") {
          this.decodedImages.add(url);
          await decodeImage(objectUrl);
        }

        return objectUrl;
      } catch {
        this.failed.add(url);
        return null;
      } finally {
        this.inFlight.delete(url);
      }
    })();

    this.inFlight.set(url, task);
    return task;
  }

  /**
   * Stage 1: Fetch opening backdrop, initial stickers, Happy Birthday piano,
   * plus optional external prewarm promises (e.g. countdown SFX/voice buffers).
   */
  preloadCore(opts?: {
    onProgress?: (ratio: number) => void;
    extraTasks?: Array<Promise<unknown>>;
    maxWaitMs?: number;
  }): Promise<void> {
    if (this.coreReady) {
      opts?.onProgress?.(1);
      return Promise.resolve();
    }
    if (this.corePromise) return this.corePromise;

    CORE_IMAGE_URLS.forEach((u) => this.trackedImages.add(u));
    CORE_AUDIO_URLS.forEach((u) => this.trackedAudio.add(u));

    const extra = opts?.extraTasks ?? [];
    const totalSteps = CORE_IMAGE_URLS.length + CORE_AUDIO_URLS.length + extra.length;
    let completed = 0;

    const advance = () => {
      completed += 1;
      opts?.onProgress?.(Math.min(1, completed / Math.max(1, totalSteps)));
    };

    const allTasks = Promise.all([
      ...CORE_IMAGE_URLS.map((url) => this.cacheAsset(url, "image").finally(advance)),
      ...CORE_AUDIO_URLS.map((url) => this.cacheAsset(url, "audio").finally(advance)),
      ...extra.map((p) => p.catch(() => null).finally(advance)),
    ]).then(() => {});

    const safetyTimeout = new Promise<void>((resolve) => {
      if (typeof window === "undefined") {
        resolve();
        return;
      }
      window.setTimeout(resolve, opts?.maxWaitMs ?? 4500);
    });

    this.corePromise = Promise.race([allTasks, safetyTimeout]).then(() => {
      this.coreReady = true;
      opts?.onProgress?.(1);
    });

    return this.corePromise;
  }

  /**
   * Stage 2: Silently pre-download every memory photo, video poster, remaining sticker,
   * Memories BGM, and all 23 video clips in chronological order.
   */
  startBackgroundPreload(slides: BirthdaySlide[]): void {
    if (this.bgStarted || typeof window === "undefined") return;
    this.bgStarted = true;

    const uniqueImages = new Set<string>(EXTRA_BG_IMAGE_URLS);
    const uniqueVideos = new Set<string>();

    for (const slide of slides) {
      const { images, videos } = collectSlideMediaUrls(slide);
      images.forEach((img) => {
        if (!CORE_IMAGE_URLS.includes(img as (typeof CORE_IMAGE_URLS)[number])) {
          uniqueImages.add(img);
        }
      });
      videos.forEach((vid) => uniqueVideos.add(vid));
    }

    uniqueImages.forEach((u) => this.trackedImages.add(u));
    uniqueVideos.forEach((u) => this.trackedVideos.add(u));
    EXTRA_BG_AUDIO_URLS.forEach((u) => this.trackedAudio.add(u));

    this.imageQueue = [...uniqueImages];
    this.videoQueue = [...uniqueVideos];

    // Preload the Memories BGM right away so crossfading into Section 2 is instant
    const audioFirst = Promise.all(
      EXTRA_BG_AUDIO_URLS.map((url) => this.cacheAsset(url, "audio"))
    );

    const spawnImageWorker = async () => {
      while (this.imageQueue.length > 0) {
        const nextUrl = this.imageQueue.shift();
        if (!nextUrl) continue;
        await this.cacheAsset(nextUrl, "image");
      }
    };

    // Drain lightweight photos & posters first (concurrency 4), then start chronological videos (concurrency 2)
    const imagePool = Promise.all([
      audioFirst,
      spawnImageWorker(),
      spawnImageWorker(),
      spawnImageWorker(),
      spawnImageWorker(),
    ]);

    imagePool.finally(() => {
      this.ensureVideoWorkers();
    });
  }

  private ensureVideoWorkers(): void {
    if (this.videoWorkersStarted) return;
    this.videoWorkersStarted = true;

    const spawnVideoWorker = async () => {
      while (this.videoQueue.length > 0) {
        const nextUrl = this.videoQueue.shift();
        if (!nextUrl) continue;
        await this.cacheAsset(nextUrl, "video");
      }
    };

    void Promise.all([spawnVideoWorker(), spawnVideoWorker()]);
  }

  /**
   * Moves media for the current slide and the next several upcoming slides to the front
   * of the background queues whenever the user navigates or jumps ahead.
   */
  prioritizeFromSlide(slides: BirthdaySlide[], activeSlideIndex: number): void {
    if (!this.bgStarted) return;

    const cfgIdx = Math.max(0, activeSlideIndex - 1);
    const windowEnd = Math.min(slides.length, cfgIdx + 5);

    const urgentImages: string[] = [];
    const urgentVideos: string[] = [];

    for (let i = cfgIdx; i < windowEnd; i += 1) {
      const { images, videos } = collectSlideMediaUrls(slides[i]);
      images.forEach((u) => {
        if (!this.blobUrls.has(u) && !urgentImages.includes(u)) urgentImages.push(u);
      });
      videos.forEach((u) => {
        if (!this.blobUrls.has(u) && !urgentVideos.includes(u)) urgentVideos.push(u);
      });
    }

    if (urgentImages.length > 0) {
      this.imageQueue = [
        ...urgentImages,
        ...this.imageQueue.filter((u) => !urgentImages.includes(u)),
      ];
    }

    if (urgentVideos.length > 0) {
      this.videoQueue = [
        ...urgentVideos,
        ...this.videoQueue.filter((u) => !urgentVideos.includes(u)),
      ];
      this.ensureVideoWorkers();
    }
  }

  getStats(): MediaVaultStats {
    let cachedImages = 0;
    this.trackedImages.forEach((u) => {
      if (this.blobUrls.has(u)) cachedImages += 1;
    });

    let cachedVideos = 0;
    this.trackedVideos.forEach((u) => {
      if (this.blobUrls.has(u)) cachedVideos += 1;
    });

    let cachedAudio = 0;
    this.trackedAudio.forEach((u) => {
      if (this.blobUrls.has(u)) cachedAudio += 1;
    });

    return {
      coreReady: this.coreReady,
      cachedImages,
      totalImages: this.trackedImages.size,
      cachedVideos,
      totalVideos: this.trackedVideos.size,
      cachedAudio,
      totalAudio: this.trackedAudio.size,
    };
  }
}

export const mediaVault = new MediaVaultManager();
