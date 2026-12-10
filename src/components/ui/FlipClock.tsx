import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface FlipPairProps {
  value: string;
}

function FlipPair({ value }: FlipPairProps) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (value !== prevRef.current) {
      setPrevious(prevRef.current);
      setCurrent(value);
      prevRef.current = value;
    }
  }, [value]);

  const isChanging = current !== previous;

  return (
    <div className="flip-unit">
      {/* Static Top Half (shows incoming value underneath) */}
      <div className="flip-half flip-top-static">
        <span className="flip-digit-text">{current}</span>
      </div>

      {/* Static Bottom Half (shows previous value until bottom flap swings down) */}
      <div className="flip-half flip-bottom-static">
        <span className="flip-digit-text">{isChanging ? previous : current}</span>
      </div>

      {/* Animated Top Half Folding Downward */}
      {isChanging && (
        <motion.div
          key={`top-${current}-${previous}`}
          className="flip-half flip-top-flap"
          initial={{ rotateX: 0 }}
          animate={{ rotateX: -90 }}
          transition={{ duration: 0.24, ease: "easeIn" }}
        >
          <span className="flip-digit-text">{previous}</span>
        </motion.div>
      )}

      {/* Animated Bottom Half Swinging Down Into Place */}
      {isChanging && (
        <motion.div
          key={`bot-${current}-${previous}`}
          className="flip-half flip-bottom-flap"
          initial={{ rotateX: 90 }}
          animate={{ rotateX: 0 }}
          transition={{ duration: 0.26, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="flip-digit-text">{current}</span>
        </motion.div>
      )}

      {/* Center Mechanical Hinge Crease + Pins */}
      <div className="flip-hinge-line" aria-hidden="true" />
    </div>
  );
}

export interface FlipClockProps {
  step: number; // 0..4 => 23:59:55..59, 5 => 00:00:00 (11 DEC 2026)
}

const CLOCK_SEQUENCE = [
  { date: "10 DEC 2026 · 5s", hh: "23", mm: "59", ss: "55", midnight: false },
  { date: "10 DEC 2026 · 4s", hh: "23", mm: "59", ss: "56", midnight: false },
  { date: "10 DEC 2026 · 3s", hh: "23", mm: "59", ss: "57", midnight: false },
  { date: "10 DEC 2026 · 2s", hh: "23", mm: "59", ss: "58", midnight: false },
  { date: "10 DEC 2026 · 1s", hh: "23", mm: "59", ss: "59", midnight: false },
  { date: "11 DEC 2026", hh: "00", mm: "00", ss: "00", midnight: true },
];

export function FlipClock({ step }: FlipClockProps) {
  const frame = CLOCK_SEQUENCE[Math.min(CLOCK_SEQUENCE.length - 1, Math.max(0, step))];

  return (
    <motion.div
      className={`flip-clock-board ${frame.midnight ? "is-midnight" : ""}`}
      initial={{ opacity: 0, y: -22, rotateZ: -2 }}
      animate={{ opacity: 1, y: 0, rotateZ: -0.7 }}
      exit={{ opacity: 0, y: -28, scale: 0.94, transition: { duration: 0.25 } }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
    >
      {/* Translucent Glue Tape Pinning the Textured Flip Clock to the Wooden Wall */}
      <motion.div
        className="clock-glue-tape"
        aria-hidden="true"
        initial={{ opacity: 0, x: "-50%", scaleX: 0.2 }}
        animate={{ opacity: 1, x: "-50%", scaleX: 1 }}
        transition={{ duration: 0.36, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Textured Paper Header Date */}
      <div className="flip-clock-date-row">
        <AnimatePresence mode="wait">
          <motion.span
            key={frame.date}
            className={`flip-clock-date ${frame.midnight ? "is-midnight" : ""}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.24 }}
          >
            {frame.date}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* 3 Split-Flap Paper Cards: HH : MM : SS */}
      <div className="flip-clock-digits">
        <FlipPair value={frame.hh} />
        <span className="flip-colon" aria-hidden="true">:</span>
        <FlipPair value={frame.mm} />
        <span className="flip-colon" aria-hidden="true">:</span>
        <FlipPair value={frame.ss} />
      </div>
    </motion.div>
  );
}
