import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { BirthdaySlide } from "../../config/birthdayConfig";
import { mediaVault } from "../../utils/mediaVault";
import type { LightboxMedia } from "./LightboxModal";
import { StackedMemoryDeck } from "./StackedMemoryDeck";
import { InlineTornSticker, TornStickerLayer } from "./TornStickerLayer";
import { WrittenText } from "./WrittenText";

interface ScrollSlide3DProps {
  slide: BirthdaySlide;
  slideIndex: number;
  direction: number;
  isLightboxOpen: boolean;
  onOpenMedia: (media: LightboxMedia) => void;
  onReplayCelebration?: () => void;
  onVideoAudioActive?: (audible: boolean) => void;
}

function getAdaptiveFrameDimensions(
  ratio: number,
  hasMessageBelow: boolean,
  isStacked = false,
  hasDescription = false
) {
  const safeRatio = Math.max(0.38, Math.min(2.8, ratio || 1));

  if (safeRatio > 1.12) {
    return {
      photoWidth: "min(84vw, 326px)",
      aspectRatio: String(safeRatio),
      isLandscape: true,
    };
  }

  if (safeRatio < 0.88) {
    const maxH = isStacked && hasDescription ? 248 : hasDescription ? 262 : hasMessageBelow ? 286 : 395;
    const minW = isStacked && hasDescription ? 122 : hasDescription ? 128 : 150;
    const widthFromHeight = Math.round(maxH * safeRatio);
    const clampedW = Math.max(minW, Math.min(242, widthFromHeight));
    return {
      photoWidth: `min(70vw, ${clampedW}px)`,
      aspectRatio: String(safeRatio),
      isLandscape: false,
    };
  }

  return {
    photoWidth: isStacked && hasDescription ? "min(62vw, 224px)" : "min(70vw, 244px)",
    aspectRatio: String(safeRatio),
    isLandscape: false,
  };
}

export function ScrollSlide3D({
  slide,
  slideIndex,
  direction,
  isLightboxOpen,
  onOpenMedia,
  onReplayCelebration,
  onVideoAudioActive,
}: ScrollSlide3DProps) {
  const frameRef = useRef<HTMLButtonElement>(null);
  const videoElRef = useRef<HTMLVideoElement>(null);
  const peelTimerRef = useRef<number | null>(null);
  const wasLightboxOpenRef = useRef<boolean>(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 22 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  const [detectedRatio, setDetectedRatio] = useState<number>(slide.aspectRatio ?? 1);
  const [activeStackIdx, setActiveStackIdx] = useState<number>(0);
  const [videoMuted, setVideoMuted] = useState<boolean>(true);
  const [stackVideoAudible, setStackVideoAudible] = useState<boolean>(false);
  const [isPeelingTape, setIsPeelingTape] = useState<boolean>(false);

  const hasStack = Boolean(slide.stack && slide.stack.length > 0);
  const hasVideo = Boolean(slide.video);
  const hasVideoSound = hasVideo && !slide.silentVideo;

  useEffect(() => {
    if (wasLightboxOpenRef.current && !isLightboxOpen) {
      setIsPeelingTape(false);
      if (hasVideo) {
        setVideoMuted(true);
      }
    }
    wasLightboxOpenRef.current = isLightboxOpen;
  }, [hasVideo, isLightboxOpen]);

  // Keep memory videos muted by default until the user taps the audio badge
  useEffect(() => {
    if (!hasVideo || hasStack) return;
    const vid = videoElRef.current;
    if (!vid) return;

    const shouldMute = isLightboxOpen || !hasVideoSound || videoMuted;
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
  }, [hasStack, hasVideo, hasVideoSound, isLightboxOpen, slide.id, videoMuted]);

  useEffect(() => {
    const isAudible = Boolean(
      !isLightboxOpen &&
        ((hasVideoSound && !hasStack && !videoMuted) || (hasStack && stackVideoAudible))
    );
    onVideoAudioActive?.(isAudible);
    return () => {
      onVideoAudioActive?.(false);
    };
  }, [hasStack, hasVideoSound, isLightboxOpen, onVideoAudioActive, stackVideoAudible, videoMuted]);

  useEffect(() => {
    return () => {
      if (peelTimerRef.current !== null) {
        window.clearTimeout(peelTimerRef.current);
      }
    };
  }, []);

  const hasPhoto = Boolean(slide.image);
  const hasMedia = hasStack || hasVideo || hasPhoto;
  const resolvedImageSrc = useMemo(() => mediaVault.resolve(slide.image), [slide.image]);
  const resolvedVideoSrc = useMemo(() => mediaVault.resolve(slide.video), [slide.video]);
  const resolvedPosterSrc = useMemo(() => mediaVault.resolve(slide.poster), [slide.poster]);

  const activeStackItem = hasStack ? slide.stack![activeStackIdx % slide.stack!.length] : undefined;
  const activeTitle = activeStackItem?.cardTitle ?? slide.title;
  const activeMessage = activeStackItem?.cardMessage ?? slide.message;
  const activeCaption = activeStackItem?.caption ?? slide.caption;
  const activeRatio = activeStackItem?.aspectRatio ?? slide.aspectRatio ?? detectedRatio;

  const hasTextBelow = Boolean(activeTitle || activeMessage || slide.segments?.length);
  const hasDescription = Boolean(activeMessage);
  const dims = getAdaptiveFrameDimensions(activeRatio, hasTextBelow, hasStack, hasDescription);

  const variant = slide.variant || (hasMedia ? "memory" : "story");
  const density = slide.density || "balanced";
  const isStickyWish = Boolean(slide.stickyWish);
  const restTilt = slideIndex % 2 === 1 ? -1.4 : 1.4;
  const tapeAngle = slideIndex % 2 === 1 ? 2.2 : -2.0;
  const textBaseDelay = hasMedia ? 0.44 : 0.22;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    el.style.setProperty("--gx", `${(nx + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(ny + 0.5) * 100}%`);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const triggerPeelAndZoom = (media: LightboxMedia) => {
    if (isPeelingTape) return;
    setIsPeelingTape(true);
    if (peelTimerRef.current !== null) window.clearTimeout(peelTimerRef.current);
    peelTimerRef.current = window.setTimeout(() => {
      onOpenMedia(media);
    }, 235);
  };

  const handleToggleVideoSound = () => {
    const nextMuted = !videoMuted;
    setVideoMuted(nextMuted);
    const vid = videoElRef.current;
    if (vid) {
      vid.muted = nextMuted;
      if (vid.paused) {
        vid.play().catch(() => {});
      }
    }
  };

  const handleExpandVideo = () => {
    const wasMuted = videoMuted;
    setVideoMuted(true);
    if (videoElRef.current) {
      videoElRef.current.muted = true;
    }
    triggerPeelAndZoom({
      type: "video",
      src: slide.video!,
      poster: slide.poster,
      silent: slide.silentVideo,
      muted: Boolean(slide.silentVideo || wasMuted),
      aspectRatio: activeRatio,
      caption: activeCaption || activeTitle || slide.eyebrow || "",
    });
  };

  return (
    <motion.section
      key={slide.id}
      className={`stage-slide ${isStickyWish ? "slide-under-sticky-wish" : ""} density-${density}`}
      initial={{ opacity: 0, y: direction >= 0 ? 28 : -28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{
        opacity: 0,
        y: direction >= 0 ? -28 : 28,
        scale: 0.97,
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
      }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Floating Hearts Backdrop on Greeting Screen */}
      <TornStickerLayer heartsBg={slide.heartsBg} />

      <div className={`clean-slide-content ${isStickyWish ? "is-sticky-wish-body" : ""}`}>
        {/* Top In-Flow Sticker on non-media Story/Chapter/Greeting Slides */}
        {!hasMedia && !isStickyWish && slide.sticker && (
          <InlineTornSticker
            sticker={slide.sticker}
            slideIndex={slideIndex}
            placement="top"
          />
        )}

        {/* Stacked Photos & Clips Deck (NO masking tape above, infinite swipe loop!) */}
        {hasStack && (
          <StackedMemoryDeck
            items={slide.stack!}
            activeIdx={activeStackIdx}
            isLightboxOpen={isLightboxOpen}
            onChangeIndex={setActiveStackIdx}
            onOpenMedia={onOpenMedia}
            onVideoAudioActive={setStackVideoAudible}
            getDims={(r) => getAdaptiveFrameDimensions(r, hasTextBelow, hasStack, hasDescription)}
          />
        )}

        {/* Single Taped Photo Polaroid (photo visible immediately, gentle breeze corner flutter, tape peels in reverse on click) */}
        {!hasStack && hasPhoto && (
          <div className="photo-tilt-shell">
            <div
              className={`polaroid-breeze-pivot ${isPeelingTape || isLightboxOpen ? "is-still" : ""}`}
              style={{ "--rest-tilt": `${restTilt}deg` } as React.CSSProperties}
            >
              {/* Soft dynamic bottom-corner cast shadow breathing gently with the breeze */}
              <div className="polaroid-breeze-shadow" aria-hidden="true" />

              <motion.button
                ref={frameRef}
                type="button"
                className={`polaroid-card-frame ${dims.isLandscape ? "is-landscape" : ""}`}
                style={{ rotateX, rotateY }}
                initial={{
                  opacity: 0,
                  y: direction >= 0 ? 40 : -36,
                  rotateZ: -4,
                  scale: 0.92,
                }}
                animate={
                  isPeelingTape
                    ? { opacity: 0.88, y: -10, rotateZ: 0, scale: 1.05 }
                    : { opacity: 1, y: 0, rotateZ: 0, scale: 1 }
                }
                transition={{ duration: isPeelingTape ? 0.24 : 0.44, ease: [0.22, 1, 0.36, 1] }}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                onClick={() =>
                  triggerPeelAndZoom({
                    type: "image",
                    src: slide.image!,
                    aspectRatio: activeRatio,
                    caption: activeCaption || activeTitle || slide.eyebrow || "",
                  })
                }
                aria-label={`View photo: ${activeCaption || activeTitle || "memory"}`}
              >
                {/* Glue Tape: unrolls in on mount, peels off in reverse order when clicked */}
                <motion.div
                  className="polaroid-glue-tape"
                  aria-hidden="true"
                  initial={{
                    opacity: 0,
                    x: "-50%",
                    scaleX: 0.12,
                    scaleY: 1.15,
                    y: -9,
                    rotateZ: tapeAngle - 3,
                  }}
                  animate={
                    isPeelingTape
                      ? {
                          opacity: 0,
                          x: "-50%",
                          scaleX: 0.12,
                          scaleY: 1.15,
                          y: -11,
                          rotateZ: tapeAngle - 3,
                        }
                      : {
                          opacity: 1,
                          x: "-50%",
                          scaleX: 1,
                          scaleY: 1,
                          y: 0,
                          rotateZ: tapeAngle,
                        }
                  }
                  transition={{
                    duration: isPeelingTape ? 0.2 : 0.32,
                    delay: isPeelingTape ? 0 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />

                <div
                  className="polaroid-photo-window"
                  style={{
                    width: dims.photoWidth,
                    aspectRatio: dims.aspectRatio,
                  }}
                >
                  <motion.img
                    className="polaroid-photo-img"
                    src={resolvedImageSrc}
                    data-asset-src={slide.image}
                    alt={activeCaption || activeTitle || "memory"}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth > 0 && img.naturalHeight > 0 && !slide.aspectRatio) {
                        setDetectedRatio(img.naturalWidth / img.naturalHeight);
                      }
                    }}
                    initial={{ scale: 1.03 }}
                    animate={{ scale: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  <motion.div
                    className="polaroid-develop-sheen"
                    aria-hidden="true"
                    initial={{ x: "-130%", opacity: 0 }}
                    animate={{ x: "145%", opacity: [0, 0.55, 0] }}
                    transition={{
                      duration: 0.65,
                      delay: 0.38,
                      ease: "easeInOut",
                    }}
                  />
                  <div className="photo-glare" aria-hidden="true" />
                </div>

                {activeCaption && (
                  <p className="polaroid-hand-caption">{activeCaption}</p>
                )}

                {/* Subtle lower-right paper curl sheen catching air */}
                <div className="polaroid-corner-breeze" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        )}

        {/* Taped Living-Motion Video Polaroid */}
        {!hasStack && hasVideo && (
          <div className="photo-tilt-shell">
            <div
              className={`polaroid-breeze-pivot ${isPeelingTape || isLightboxOpen ? "is-still" : ""}`}
              style={{ "--rest-tilt": `${restTilt}deg` } as React.CSSProperties}
            >
              <div className="polaroid-breeze-shadow" aria-hidden="true" />

              <motion.div
                className={`polaroid-card-frame video-polaroid-frame ${dims.isLandscape ? "is-landscape" : ""}`}
                initial={{
                  opacity: 0,
                  y: direction >= 0 ? 40 : -36,
                  rotateZ: -4,
                  scale: 0.92,
                }}
                animate={
                  isPeelingTape
                    ? { opacity: 0.88, y: -10, rotateZ: 0, scale: 1.05 }
                    : { opacity: 1, y: 0, rotateZ: 0, scale: 1 }
                }
                transition={{ duration: isPeelingTape ? 0.24 : 0.44, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  className="polaroid-glue-tape"
                  aria-hidden="true"
                  initial={{
                    opacity: 0,
                    x: "-50%",
                    scaleX: 0.12,
                    scaleY: 1.15,
                    y: -9,
                    rotateZ: tapeAngle - 3,
                  }}
                  animate={
                    isPeelingTape
                      ? {
                          opacity: 0,
                          x: "-50%",
                          scaleX: 0.12,
                          scaleY: 1.15,
                          y: -11,
                          rotateZ: tapeAngle - 3,
                        }
                      : {
                          opacity: 1,
                          x: "-50%",
                          scaleX: 1,
                          scaleY: 1,
                          y: 0,
                          rotateZ: tapeAngle,
                        }
                  }
                  transition={{
                    duration: isPeelingTape ? 0.2 : 0.32,
                    delay: isPeelingTape ? 0 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />

                <div
                  className="polaroid-photo-window video-frame-window"
                  style={{
                    width: dims.photoWidth,
                    aspectRatio: dims.aspectRatio,
                  }}
                >
                  <video
                    ref={videoElRef}
                    className="polaroid-photo-img"
                    src={resolvedVideoSrc}
                    poster={resolvedPosterSrc}
                    data-asset-src={slide.video}
                    autoPlay
                    loop
                    playsInline
                    preload="auto"
                    muted={!hasVideoSound || videoMuted || isLightboxOpen}
                  />

                  {hasVideoSound && (
                    <button
                      type="button"
                      className="video-sound-hitarea"
                      onClick={handleToggleVideoSound}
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
                    onClick={handleExpandVideo}
                    aria-label="Open video fullscreen"
                    title="Fullscreen"
                  >
                    ⤢
                  </button>

                  <div className="photo-glare" aria-hidden="true" />
                </div>

                {activeCaption && (
                  <p className="polaroid-hand-caption">{activeCaption}</p>
                )}

                <div className="polaroid-corner-breeze" aria-hidden="true" />
              </motion.div>
            </div>
          </div>
        )}

        {/* Foreground Letter-by-Letter Written Typography */}
        {((!isStickyWish && slide.eyebrow) ||
          slide.segments?.length ||
          activeTitle ||
          activeMessage ||
          (slide.isFinale && onReplayCelebration)) && (
          <div className={`clean-text-block variant-${variant} density-${density}`}>
            {!isStickyWish && slide.eyebrow && (
              <WrittenText
                segments={[{ text: slide.eyebrow, size: "sm" }]}
                baseDelay={textBaseDelay}
                charStep={0.02}
                className="eyebrow-written"
              />
            )}

            {slide.segments && slide.segments.length > 0 && (
              <WrittenText
                segments={slide.segments}
                baseDelay={!isStickyWish && slide.eyebrow ? textBaseDelay + 0.1 : textBaseDelay}
                charStep={
                  variant === "greeting"
                    ? 0.068
                    : slide.segments.reduce((n, seg) => n + seg.text.length, 0) > 140
                      ? 0.022
                      : 0.03
                }
                showFlourish={slide.showFlourish}
                className={
                  variant === "greeting"
                    ? "greeting-written"
                    : isStickyWish
                      ? "wish-written"
                      : "story-written"
                }
              />
            )}

            {activeTitle && (
              <WrittenText
                key={`title-${slide.id}-${activeTitle}`}
                segments={[{ text: activeTitle, emphasis: true, size: "lg" }]}
                baseDelay={activeStackIdx > 0 ? 0.04 : textBaseDelay + 0.08}
                charStep={0.018}
              />
            )}

            {activeMessage && (
              <WrittenText
                key={`msg-${slide.id}-${activeMessage}`}
                segments={[{ text: activeMessage, size: "md" }]}
                baseDelay={activeStackIdx > 0 ? 0.14 : textBaseDelay + 0.18}
                charStep={0.014}
                className={variant === "memory" ? "memory-note-written" : ""}
              />
            )}

            {slide.isFinale && onReplayCelebration && (
              <motion.button
                type="button"
                className="finale-replay-btn"
                onClick={onReplayCelebration}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: textBaseDelay + 0.35 }}
              >
                Throw Gold Confetti Again ✨
              </motion.button>
            )}
          </div>
        )}

        {/* Bottom Tucked Reaction Sticker on Sticky Wish Slides */}
        {isStickyWish && slide.sticker && (
          <InlineTornSticker
            sticker={slide.sticker}
            slideIndex={slideIndex}
            placement="bottom"
          />
        )}
      </div>
    </motion.section>
  );
}
