import type { ReactNode } from "react";
import { motion } from "framer-motion";

export interface TextSegment {
  text: string;
  emphasis?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  breakAfter?: boolean;
}

interface WrittenTextProps {
  segments: TextSegment[];
  baseDelay?: number;
  charStep?: number;
  showFlourish?: boolean;
  className?: string;
}

/**
 * Renders mixed-scale editorial text where every character writes out sequentially,
 * grouped into discrete `.wt-line` rows so large emphasis lines never crowd or
 * collide with regular lines.
 */
export function WrittenText({
  segments,
  baseDelay = 0.12,
  charStep = 0.026,
  showFlourish = false,
  className = "",
}: WrittenTextProps) {
  let runningIndex = 0;

  const lines: ReactNode[][] = [[]];

  segments.forEach((seg, segIdx) => {
    const tokens = seg.text.split(/(\s+)/);
    const segSizeClass = `wt-size-${seg.size || "md"}`;
    const emphasisClass = seg.emphasis ? "wt-emphasis" : "wt-regular";

    tokens.forEach((token, tokIdx) => {
      if (!token) return;

      if (/^\s+$/.test(token)) {
        if (token.includes("\n")) {
          lines.push([]);
          return;
        }
        // Skip leading whitespace on an empty visual line so center alignment stays crisp
        if (lines[lines.length - 1].length === 0) return;
        runningIndex += 1;
        lines[lines.length - 1].push(
          <span key={`sp-${segIdx}-${tokIdx}`} className={`wt-space ${segSizeClass}`}>
            {" "}
          </span>
        );
        return;
      }

      const chars = Array.from(token);
      lines[lines.length - 1].push(
        <span
          key={`wd-${segIdx}-${tokIdx}`}
          className={`wt-word ${segSizeClass} ${emphasisClass}`}
        >
          {chars.map((ch, cIdx) => {
            const delay = baseDelay + runningIndex * charStep;
            runningIndex += 1;
            return (
              <motion.span
                key={`ch-${segIdx}-${tokIdx}-${cIdx}`}
                className="wt-char"
                initial={{
                  opacity: 0,
                  y: 7,
                  clipPath: "inset(-25% 100% -25% -10%)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  clipPath: "inset(-25% -15% -25% -15%)",
                }}
                transition={{
                  duration: 0.24,
                  delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
      );
    });

    if (seg.breakAfter) {
      lines.push([]);
    }
  });

  const nonEmptyLines = lines.filter((line) => line.length > 0);
  const finishTime = baseDelay + runningIndex * charStep;

  return (
    <div className={`written-text-block ${className}`}>
      <div className="written-text-lines">
        {nonEmptyLines.map((lineNodes, lineIdx) => (
          <div key={`line-${lineIdx}`} className="wt-line">
            {lineNodes}
          </div>
        ))}
      </div>

      {showFlourish && (
        <svg
          className="written-flourish-svg"
          viewBox="0 0 180 18"
          aria-hidden="true"
        >
          <motion.path
            d="M 8 11 Q 58 4 92 10 T 172 8"
            fill="none"
            stroke="url(#flourishGold)"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.9 }}
            transition={{
              pathLength: {
                duration: 0.55,
                delay: Math.min(1.5, finishTime * 0.72),
                ease: [0.22, 1, 0.36, 1],
              },
              opacity: {
                duration: 0.2,
                delay: Math.min(1.5, finishTime * 0.72),
              },
            }}
          />
          <defs>
            <linearGradient id="flourishGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(245, 202, 123, 0.1)" />
              <stop offset="50%" stopColor="#ffd788" />
              <stop offset="100%" stopColor="rgba(255, 155, 184, 0.2)" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </div>
  );
}
