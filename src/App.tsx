import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BIRTHDAY_CONFIG, type SlideMood } from "./config/birthdayConfig";
import { celebrationAudio } from "./audio/celebrationAudio";
import { mediaVault } from "./utils/mediaVault";
import { Scene3D } from "./components/three/Scene3D";
import type { Confetti3DHandle } from "./components/three/Confetti3D";
import { SunlitWallBackdrop } from "./components/ui/SunlitWallBackdrop";
import { FairyLights } from "./components/ui/FairyLights";
import { FlipClock } from "./components/ui/FlipClock";
import { HeroReveal3D } from "./components/ui/HeroReveal3D";
import { StickyWishHeader } from "./components/ui/StickyWishHeader";
import { ScrollSlide3D } from "./components/ui/ScrollSlide3D";
import { LightboxModal, type LightboxMedia } from "./components/ui/LightboxModal";

export function App() {
  const cfg = BIRTHDAY_CONFIG;
  const totalSlides = 1 + cfg.slides.length;

  const confettiRef = useRef<Confetti3DHandle | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const avoidLowerTextRef = useRef<boolean>(false);

  const activeIndexRef = useRef<number>(0);
  const swipeLockUntilRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // timerStep: 0..4 => 23:59:55..59, 5 => 00:00:00 (11 DEC 2026, stopped at top)
  const [coreReady, setCoreReady] = useState<boolean>(false);
  const [coreProgress, setCoreProgress] = useState<number>(0);
  const [audioGateOpen, setAudioGateOpen] = useState<boolean>(false);
  const [timerStep, setTimerStep] = useState<number>(0);
  const [heroRevealed, setHeroRevealed] = useState<boolean>(false);
  const [showScrollCue, setShowScrollCue] = useState<boolean>(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [scrollDirection, setScrollDirection] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => celebrationAudio.isEnabled());
  const [audioBlocked, setAudioBlocked] = useState<boolean>(() => celebrationAudio.isBlocked());
  const [countdownRunId, setCountdownRunId] = useState<number>(0);
  const [lightboxMedia, setLightboxMedia] = useState<LightboxMedia | null>(null);
  const [inlineVideoAudible, setInlineVideoAudible] = useState<boolean>(false);
  const [lightboxVideoAudible, setLightboxVideoAudible] = useState<boolean>(false);

  const memoriesChapterIdx = cfg.slides.findIndex((s) => s.id === "section-2-intro");
  const memoriesStartSlideIndex = memoriesChapterIdx >= 0 ? 1 + memoriesChapterIdx : totalSlides;
  const repriseChapterIdx = cfg.slides.findIndex((s) => s.id === "closing-5-reprise");
  const repriseStartSlideIndex = repriseChapterIdx >= 0 ? 1 + repriseChapterIdx : totalSlides;
  const prevAudioSlideRef = useRef<number>(0);

  useEffect(() => {
    document.title = cfg.pageTitle;
    celebrationAudio.initDefaultOn();
    (window as unknown as Record<string, unknown>).__mediaVault = mediaVault;

    let mounted = true;
    void mediaVault
      .preloadCore({
        onProgress: (ratio) => {
          if (mounted) setCoreProgress(ratio);
        },
        extraTasks: [celebrationAudio.preloadCorePack()],
        maxWaitMs: 4500,
      })
      .then(async () => {
        if (!mounted) return;
        const canAutoPlay = await celebrationAudio.probeAutoplay();
        if (!mounted) return;
        setAudioGateOpen(canAutoPlay);
        setCoreReady(true);
        mediaVault.startBackgroundPreload(cfg.slides);
      });

    const unsubBlocked = celebrationAudio.subscribeBlocked(setAudioBlocked);
    return () => {
      mounted = false;
      unsubBlocked();
    };
  }, [cfg.pageTitle, cfg.slides]);

  // Prioritize upcoming photos & videos around whichever slide the viewer moves to
  useEffect(() => {
    if (!coreReady) return;
    mediaVault.prioritizeFromSlide(cfg.slides, activeSlideIndex);
  }, [activeSlideIndex, cfg.slides, coreReady]);

  // Smooth Instrumental Crossfade: Happy Birthday Piano (Section 1) <-> Memories Flute <-> Closing Reprise Piano
  useEffect(() => {
    const prevIdx = prevAudioSlideRef.current;
    prevAudioSlideRef.current = activeSlideIndex;

    if (activeSlideIndex === 0) {
      const countdownOver = timerStep === 5 && heroRevealed;
      celebrationAudio.setMusicSection(countdownOver ? "wishes" : "none");
      return;
    }

    if (activeSlideIndex >= repriseStartSlideIndex) {
      celebrationAudio.setMusicSection("wishes", {
        restart: prevIdx < repriseStartSlideIndex,
      });
      return;
    }

    celebrationAudio.setMusicSection(
      activeSlideIndex >= memoriesStartSlideIndex ? "memories" : "wishes"
    );
  }, [
    activeSlideIndex,
    heroRevealed,
    memoriesStartSlideIndex,
    repriseStartSlideIndex,
    timerStep,
  ]);

  // Duck background music softly while an unmuted memory video is playing
  useEffect(() => {
    celebrationAudio.setVideoDucking(Boolean(lightboxVideoAudible || inlineVideoAudible));
  }, [inlineVideoAudible, lightboxVideoAudible]);

  // 5-Second Flip-Clock & Child Voice Countdown ("Five..One -> YAAAY!") -> Confetti + Hero below
  useEffect(() => {
    if (!coreReady || !audioGateOpen) return;
    let step = 0;
    setTimerStep(0);
    celebrationAudio.playCountdownSecond(5);

    let heroTimer: number | null = null;
    let cueTimer: number | null = null;

    const interval = window.setInterval(() => {
      step += 1;
      if (step < 5) {
        setTimerStep(step);
        celebrationAudio.playCountdownSecond(5 - step);
      } else {
        window.clearInterval(interval);
        // Hit 00:00:00 on 11 DEC 2026: clock stops & stays at top; kids shout "Yay!", confetti bursts & text writes below
        setTimerStep(5);
        confettiRef.current?.launchOpeningBurst();

        heroTimer = window.setTimeout(() => {
          setHeroRevealed(true);
          const totalChars =
            cfg.opening.greetingPrefix.replace(/\s+/g, "").length + cfg.friendName.length;
          const writeDuration = totalChars * 42 + 650;
          cueTimer = window.setTimeout(() => {
            setShowScrollCue(true);
          }, writeDuration);
        }, 380);
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      if (heroTimer !== null) window.clearTimeout(heroTimer);
      if (cueTimer !== null) window.clearTimeout(cueTimer);
    };
  }, [audioGateOpen, cfg.friendName.length, cfg.opening.greetingPrefix, coreReady, countdownRunId]);

  // Keep Screen 0 confetti ("graffiti") & party-popper SFX looping one by one after midnight
  useEffect(() => {
    if (timerStep !== 5 || !heroRevealed || activeSlideIndex !== 0) return;

    let loopIdx = 0;
    let popInterval: number | null = null;

    const startTimer = window.setTimeout(() => {
      popInterval = window.setInterval(() => {
        if (document.hidden) return;
        confettiRef.current?.launchLoopPop(loopIdx);
        loopIdx += 1;
      }, 1850);
    }, 1700);

    return () => {
      window.clearTimeout(startTimer);
      if (popInterval !== null) window.clearInterval(popInterval);
    };
  }, [timerStep, heroRevealed, activeSlideIndex]);

  // Fire one-time 3D confetti celebration when entering a slide with confettiBurst enabled
  useEffect(() => {
    if (activeSlideIndex <= 0) return;
    const slide = cfg.slides[activeSlideIndex - 1];
    if (!slide?.confettiBurst) return;

    const timer = window.setTimeout(() => {
      confettiRef.current?.launchFinaleCelebration();
    }, 220);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeSlideIndex, cfg.slides]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      const prev = activeIndexRef.current;
      if (clamped === prev) return;

      activeIndexRef.current = clamped;
      scrollProgressRef.current = clamped / Math.max(1, totalSlides - 1);
      avoidLowerTextRef.current = clamped > 0;
      setScrollDirection(clamped > prev ? 1 : -1);
      setActiveSlideIndex(clamped);

      if (clamped > 0) {
        setTimerStep(5);
        setHeroRevealed(true);
        setShowScrollCue(true);
      }
    },
    [totalSlides]
  );

  // One-Swipe Touch / One-Notch Wheel / Keyboard Paging
  useEffect(() => {
    const lightboxOpen = Boolean(lightboxMedia);

    const stepWithCooldown = (delta: number) => {
      if (!coreReady || !audioGateOpen) return;
      const now = Date.now();
      if (now < swipeLockUntilRef.current) return;
      swipeLockUntilRef.current = now + 420;
      goToSlide(activeIndexRef.current + delta);
    };

    const onWheel = (e: WheelEvent) => {
      if (lightboxOpen) return;
      if (Math.abs(e.deltaY) < 12) return;
      stepWithCooldown(e.deltaY > 0 ? 1 : -1);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (lightboxOpen || e.touches.length !== 1) return;
      touchStartYRef.current = e.touches[0].clientY;
      touchStartXRef.current = e.touches[0].clientX;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (lightboxOpen || touchStartYRef.current === null || touchStartXRef.current === null) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dy = touchStartYRef.current - touch.clientY;
      const dx = touchStartXRef.current - touch.clientX;
      touchStartYRef.current = null;
      touchStartXRef.current = null;

      if (Math.abs(dy) >= 34 && Math.abs(dy) > Math.abs(dx)) {
        stepWithCooldown(dy > 0 ? 1 : -1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxOpen) return;
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        stepWithCooldown(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        stepWithCooldown(-1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [audioGateOpen, coreReady, goToSlide, lightboxMedia]);

  const handleEnterWithSound = () => {
    void celebrationAudio.unlockNow();
    setAudioGateOpen(true);
  };

  const handleToggleSound = () => {
    const next = celebrationAudio.toggle();
    setSoundEnabled(next);
  };

  const handleReplayCountdown = () => {
    void celebrationAudio.unlockNow();
    if (!celebrationAudio.isEnabled()) {
      setSoundEnabled(celebrationAudio.toggle());
    }
    setHeroRevealed(false);
    setShowScrollCue(false);
    setTimerStep(0);
    setCountdownRunId((n) => n + 1);
  };

  const activeSlideConfig = activeSlideIndex > 0 ? cfg.slides[activeSlideIndex - 1] : null;
  const activeMood: SlideMood = activeSlideConfig?.mood ?? "opening";
  const fairyLightsLit = timerStep === 5 || heroRevealed;
  const fairyLightsDimmed = activeSlideIndex > 0 && activeMood !== "evening";
  const progressRatio = activeSlideIndex / Math.max(1, totalSlides - 1);

  return (
    <>
      {/* Static Sunlit Wooden Wall */}
      <SunlitWallBackdrop mood={activeMood} />

      {/* Warm Overhead Fairy Lights */}
      <FairyLights lit={fairyLightsLit} dimmed={fairyLightsDimmed} />

      {/* 3D Floating Sunbeam Dust Motes & Multi-Wave Confetti */}
      <Scene3D
        confettiRef={confettiRef}
        scrollProgressRef={scrollProgressRef}
        avoidLowerTextRef={avoidLowerTextRef}
      />

      {/* Whisper-Thin Top Progress Hairline */}
      {activeSlideIndex > 0 && (
        <div className="top-progress-track" aria-hidden="true">
          <div
            className="top-progress-fill"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      )}

      {/* Discreet Sound & Replay Controls */}
      {activeSlideIndex === 0 && timerStep === 5 && showScrollCue && (
        <button
          type="button"
          id="btn-replay-countdown"
          className="sound-fab replay-fab"
          aria-label="Replay 5-second countdown with sound"
          title="Replay countdown"
          onClick={handleReplayCountdown}
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      )}

      <button
        type="button"
        id="btn-audio-toggle"
        className="sound-fab"
        aria-pressed={soundEnabled}
        aria-label="Toggle celebration sound"
        title="Toggle sound"
        onClick={handleToggleSound}
      >
        {soundEnabled ? (
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>

      {/* Mobile Autoplay Unlock Hint (shown only if browser pauses audio after countdown started) */}
      <AnimatePresence>
        {coreReady && audioGateOpen && soundEnabled && audioBlocked && (
          <motion.button
            key="audio-unlock-pill"
            type="button"
            className="audio-unlock-pill"
            initial={{ opacity: 0, x: "-50%", y: 8 }}
            animate={{ opacity: 1, x: "-50%", y: 0 }}
            exit={{ opacity: 0, x: "-50%", y: 8 }}
            transition={{ duration: 0.25 }}
            onClick={() => void celebrationAudio.unlockNow()}
          >
            Tap anywhere for sound
          </motion.button>
        )}
      </AnimatePresence>

      {/* Single-Screen Swipe-Paged Stage */}
      <main className="swipe-stage-shell" id="scroll-track">
        <div className="stage-viewport">
          {/* Persistent "I wish" Header Pinned Across All Wishes Slides */}
          <AnimatePresence>
            {activeSlideConfig?.stickyWish && (
              <StickyWishHeader
                key="sticky-wish-anchor"
                eyebrow={activeSlideConfig.eyebrow}
                leadPrefix={activeSlideConfig.wishPrefixLead}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {!coreReady && (
              <motion.section
                key="boot-preloader"
                className="stage-slide boot-preloader-shell"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.16 } }}
              >
                <p className="boot-preloader-label">Preparing Yashi's surprise…</p>
                <div className="boot-preloader-track" aria-hidden="true">
                  <div
                    className="boot-preloader-fill"
                    style={{ transform: `scaleX(${Math.max(0.08, coreProgress)})` }}
                  />
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {coreReady && !audioGateOpen && activeSlideIndex === 0 && (
              <motion.button
                key="gift-entrance-gate"
                type="button"
                className="stage-slide gift-gate-stage"
                onClick={handleEnterWithSound}
                aria-label={`Tap anywhere to open ${cfg.friendName}'s birthday surprise with sound`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.16 } }}
              >
                <div className="gift-gate-inner">
                  <div className="torn-sticker-card gift-gate-sticker" aria-hidden="true">
                    <div className="sticker-mini-tape" />
                    <div className="torn-paper-cutout">
                      <img
                        src={mediaVault.resolve("./assets/stickers/hearts.jpg")}
                        data-asset-src="./assets/stickers/hearts.jpg"
                        alt=""
                      />
                    </div>
                  </div>
                  <p className="gift-gate-eyebrow">{cfg.opening.eyebrow}</p>
                  <h1 className="gift-gate-title">
                    A little surprise
                    <span>for {cfg.friendName}</span>
                  </h1>
                  <motion.p
                    className="gift-gate-cue"
                    animate={{ opacity: [0.55, 1, 0.55], y: [0, -3, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    Tap anywhere to begin
                  </motion.p>
                </div>
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {coreReady && audioGateOpen && activeSlideIndex === 0 && (
              <motion.section
                key="screen-0"
                className="stage-slide hero-composite-stage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{
                  opacity: 0,
                  y: -30,
                  scale: 0.96,
                  transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                }}
              >
                {/* Top Pinned Textured Flip Clock (stops & stays at 00:00:00) */}
                <FlipClock step={timerStep} />

                {/* Below Stopped Clock: Written Happy Birthday Yashi + Torn Paper Heart */}
                {heroRevealed && (
                  <HeroReveal3D
                    greetingPrefix={cfg.opening.greetingPrefix}
                    friendName={cfg.friendName}
                    showHeart={cfg.showHeart}
                  />
                )}
              </motion.section>
            )}

            {activeSlideConfig && (
              <ScrollSlide3D
                key={activeSlideConfig.id}
                slide={activeSlideConfig}
                slideIndex={activeSlideIndex}
                direction={scrollDirection}
                isLightboxOpen={Boolean(lightboxMedia)}
                onOpenMedia={setLightboxMedia}
                onReplayCelebration={() => confettiRef.current?.launchFinaleCelebration()}
                onVideoAudioActive={setInlineVideoAudible}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Minimal Bottom "Scroll" Cue */}
      <AnimatePresence>
        {activeSlideIndex === 0 && showScrollCue && (
          <motion.div
            key="bottom-scroll-cue"
            className="scroll-cue-minimal"
            role="button"
            tabIndex={0}
            aria-label="Scroll to next message"
            onClick={() => goToSlide(1)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                goToSlide(1);
              }
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 0.86, y: [0, -5, 0] }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
            transition={{
              opacity: { duration: 0.55 },
              y: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <span>{cfg.opening.scrollCueText}</span>
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Bottom Page Navigation Whisper on Slides 1..N */}
      {activeSlideIndex > 0 && activeSlideIndex < totalSlides - 1 && (
        <button
          type="button"
          className="bottom-page-hint"
          aria-label="Next screen"
          onClick={() => goToSlide(activeSlideIndex + 1)}
        >
          <span>
            {String(activeSlideIndex + 1).padStart(2, "0")} / {totalSlides}
          </span>
          <span className="hint-sep" aria-hidden="true">·</span>
          <span>NEXT</span>
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </button>
      )}

      {/* Clean Fullscreen Photo & Video Preview */}
      <LightboxModal
        media={lightboxMedia}
        onClose={() => setLightboxMedia(null)}
        onVideoAudioActive={setLightboxVideoAudible}
      />
    </>
  );
}
