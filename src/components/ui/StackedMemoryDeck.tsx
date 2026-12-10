import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo, type Variants } from "framer-motion";
import type { LightboxMedia } from "./LightboxModal";
import { mediaVault } from "../../utils/mediaVault";

export interface StackPhotoItem {
  image?: string;
  video?: string;
  poster?: string;
  silentVideo?: boolean;
  aspectRatio?: number;
  caption?: string;
  subCaption?: string;
  cardTitle?: string;
  cardMessage?: string;
}

interface StackedMemoryDeckProps {
  items: StackPhotoItem[];
  activeIdx: number;
  isLightboxOpen: boolean;
  onChangeIndex: (nextIdx: number) => void;
  onOpenMedia: (media: LightboxMedia) => void;
  onVideoAudioActive?: (audible: boolean) => void;
  getDims: (ratio: number) => {
    photoWidth: string;
    aspectRatio: string;
    isLandscape: boolean;
  };
}

const CARD_SWIPE_VARIANTS: Variants = {
  enter: (dir: number) =>
    dir === 0
      ? { opacity: 0, y: 24, scale: 0.94, rotateZ: -2 }
      : { opacity: 0, x: dir > 0 ? "105vw" : "-105vw", rotateZ: dir > 0 ? 5 : -5 },
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    rotateZ: -1.1,
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? "-105vw" : "105vw",
    rotateZ: dir >= 0 ? -6 : 6,
    transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
  }),
};

/**
 * Interactive single-photo carousel for multi-photo memories.
 * Shows only one adaptive Polaroid at a time (`1 of N` text above, pure swipe text below),
 * sliding outgoing photos off-screen and bringing the next card in from the opposite edge.
 */
export function StackedMemoryDeck({
  items,
  activeIdx,
  isLightboxOpen,
  onChangeIndex,
  onOpenMedia,
  onVideoAudioActive,
  getDims,
}: StackedMemoryDeckProps) {
  const draggingRef = useRef(false);
  const videoElRef = useRef<HTMLVideoElement>(null);
  const [swipeDir, setSwipeDir] = useState<number>(0);
  const [videoMuted, setVideoMuted] = useState<boolean>(true);

  const count = items.length;
  const safeIdx = ((activeIdx % count) + count) % count;
  const current = items[safeIdx];
  const dims = getDims(current.aspectRatio ?? 1);
  const hasVideo = Boolean(current.video);
  const hasSound = hasVideo && !current.silentVideo;
  const hasAnyVideo = items.some((it) => Boolean(it.video));
  const resolvedVideoSrc = useMemo(() => mediaVault.resolve(current.video), [current.video]);
  const resolvedPosterSrc = useMemo(() => mediaVault.resolve(current.poster), [current.poster]);
  const resolvedImageSrc = useMemo(() => mediaVault.resolve(current.image), [current.image]);

  useEffect(() => {
    setVideoMuted(true);
  }, [current.video, safeIdx]);

  useEffect(() => {
    if (!hasVideo) return;
    const vid = videoElRef.current;
    if (!vid) return;

    const shouldMute = isLightboxOpen || !hasSound || videoMuted;
    vid.muted = shouldMute;
    if (!isLightboxOpen) {
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (!vid.muted) {
            vid.muted = true;
            setVideoMuted(true);
            vid.play().catch(() => {});
          }
        });
      }
    }
  }, [hasSound, hasVideo, isLightboxOpen, safeIdx, videoMuted]);

  useEffect(() => {
    const isAudible = Boolean(hasSound && !isLightboxOpen && !videoMuted);
    onVideoAudioActive?.(isAudible);
    return () => {
      onVideoAudioActive?.(false);
    };
  }, [hasSound, isLightboxOpen, onVideoAudioActive, videoMuted]);

  const stepDeck = (delta: number) => {
    setSwipeDir(delta);
    onChangeIndex((safeIdx + delta + count) % count);
  };

  const openCurrentMedia = () => {
    if (hasVideo && current.video) {
      const wasMuted = videoMuted;
      setVideoMuted(true);
      if (videoElRef.current) videoElRef.current.muted = true;
      onOpenMedia({
        type: "video",
        src: current.video,
        poster: current.poster,
        silent: current.silentVideo,
        muted: Boolean(current.silentVideo || wasMuted),
        aspectRatio: current.aspectRatio ?? 1,
        caption: current.caption || "",
        subCaption: current.subCaption,
      });
    } else if (current.image) {
      onOpenMedia({
        type: "image",
        src: current.image,
        aspectRatio: current.aspectRatio ?? 1,
        caption: current.caption || "",
        subCaption: current.subCaption,
      });
    }
  };

  const handleToggleSound = (e: React.MouseEvent | React.PointerEvent) => {
    e.stopPropagation();
    const nextMuted = !videoMuted;
    setVideoMuted(nextMuted);
    const vid = videoElRef.current;
    if (vid) {
      vid.muted = nextMuted || !hasSound;
      if (vid.paused) vid.play().catch(() => {});
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const movedX = info.offset.x;
    const velX = info.velocity.x;
    window.setTimeout(() => {
      draggingRef.current = false;
    }, 120);

    if (movedX <= -32 || velX <= -300) {
      stepDeck(1);
    } else if (movedX >= 32 || velX >= 300) {
      stepDeck(-1);
    }
  };

  return (
    <div className="stacked-deck-shell">
      {/* Clean text counter above showing 1 of total photos */}
      <p className="stack-top-counter" aria-live="polite">
        {safeIdx + 1} of {count}
      </p>

      <div className="stacked-deck-stage">
        <AnimatePresence mode="wait" custom={swipeDir}>
          <motion.div
            key={`${safeIdx}-${current.video || current.image}`}
            custom={swipeDir}
            variants={CARD_SWIPE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            className={`polaroid-card-frame stack-front-card ${hasVideo ? "video-polaroid-frame" : ""} ${dims.isLandscape ? "is-landscape" : ""}`}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragStart={() => {
              draggingRef.current = true;
            }}
            onDragEnd={handleDragEnd}
            onClick={() => {
              if (!draggingRef.current && !hasVideo) {
                openCurrentMedia();
              }
            }}
            whileDrag={{ scale: 1.02 }}
            role={hasVideo ? undefined : "button"}
            tabIndex={hasVideo ? undefined : 0}
            aria-label={
              hasVideo
                ? undefined
                : `Photo ${safeIdx + 1} of ${count}: ${current.caption || "memory"}. Swipe left or right to change photo.`
            }
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") stepDeck(1);
              else if (e.key === "ArrowLeft") stepDeck(-1);
              else if (!hasVideo && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                openCurrentMedia();
              }
            }}
          >
            <div
              className={`polaroid-photo-window ${hasVideo ? "video-frame-window" : ""}`}
              style={{
                width: dims.photoWidth,
                aspectRatio: dims.aspectRatio,
              }}
            >
              {hasVideo ? (
                <>
                  <video
                    ref={videoElRef}
                    className="polaroid-photo-img"
                    src={resolvedVideoSrc}
                    poster={resolvedPosterSrc}
                    data-asset-src={current.video}
                    autoPlay
                    loop
                    playsInline
                    preload="auto"
                    muted={!hasSound || videoMuted || isLightboxOpen}
                  />

                  {hasSound && (
                    <button
                      type="button"
                      className="video-sound-hitarea"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleToggleSound}
                      aria-label={videoMuted ? "Unmute video sound" : "Mute video sound"}
                    >
                      <span className={`video-sound-badge ${videoMuted ? "is-muted" : "is-live"}`}>
                        {videoMuted ? "🔇 Tap for audio" : "🔊 Audio on"}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="video-expand-btn"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      openCurrentMedia();
                    }}
                    aria-label="Open video fullscreen"
                    title="Fullscreen"
                  >
                    ⤢
                  </button>
                </>
              ) : (
                <img
                  className="polaroid-photo-img"
                  src={resolvedImageSrc}
                  data-asset-src={current.image}
                  alt={current.caption || "memory photo"}
                />
              )}
              <div className="photo-glare" aria-hidden="true" />
            </div>

            <p className="polaroid-hand-caption">
              {current.caption || "\u00A0"}
            </p>
            {current.subCaption && (
              <p className="polaroid-location-caption">{current.subCaption}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pure understated swipe text with zero boxes or button borders */}
      <p className="stack-swipe-text">
        {hasAnyVideo ? "Swipe to browse" : "Swipe to change photo"}
      </p>
    </div>
  );
}
