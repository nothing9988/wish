import { useId, useMemo } from "react";
import { motion } from "framer-motion";
import { mediaVault } from "../../utils/mediaVault";

export type StickerMood =
  | "hearts"
  | "shocked"
  | "phew"
  | "laugh"
  | "smile"
  | "giggle"
  | "teary";

interface TornStickerLayerProps {
  heartsBg?: boolean;
}

const FLOATING_HEARTS = [
  { x: "9%", y: "14%", size: 24, delay: 0.08, dur: 5.2, rot: -14 },
  { x: "82%", y: "16%", size: 22, delay: 0.35, dur: 4.8, rot: 16 },
  { x: "6%", y: "44%", size: 17, delay: 0.55, dur: 4.9, rot: -18 },
  { x: "86%", y: "47%", size: 18, delay: 0.22, dur: 5.4, rot: 15 },
  { x: "10%", y: "74%", size: 23, delay: 0.3, dur: 5.6, rot: 12 },
  { x: "83%", y: "72%", size: 26, delay: 0.62, dur: 4.9, rot: -12 },
  { x: "23%", y: "84%", size: 16, delay: 0.8, dur: 4.3, rot: -8 },
  { x: "74%", y: "83%", size: 17, delay: 0.42, dur: 5.1, rot: 10 },
];

export function TornStickerLayer({ heartsBg }: TornStickerLayerProps) {
  const gradUid = useId();
  if (!heartsBg) return null;

  return (
    <div className="bg-decor-layer" aria-hidden="true">
      <div className="floating-hearts-field">
        {FLOATING_HEARTS.map((h, idx) => {
          const gradId = `bgHeartGrad-${gradUid}-${idx}`;
          return (
            <motion.div
              key={idx}
              className="floating-bg-heart"
              style={{ left: h.x, top: h.y, width: h.size, height: h.size }}
              initial={{ opacity: 0, scale: 0.45, y: 18, rotate: h.rot }}
              animate={{
                opacity: [0, 0.84, 0.62, 0.84],
                scale: [0.85, 1.08, 0.95, 1.08],
                y: [0, -14, 0],
                rotate: [h.rot - 5, h.rot + 5, h.rot - 5],
              }}
              transition={{
                duration: h.dur,
                delay: h.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <svg viewBox="0 0 24 24" width="100%" height="100%" fill={`url(#${gradId})`}>
                <defs>
                  <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ff9ebd" />
                    <stop offset="100%" stopColor="#f5ca7b" />
                  </linearGradient>
                </defs>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

interface InlineTornStickerProps {
  sticker: StickerMood;
  slideIndex: number;
  placement?: "top" | "bottom";
}

/**
 * Taped torn-paper 3D clay emoji cutout positioned directly in stage flow so it
 * balances negative space without ever colliding behind foreground typography.
 */
export function InlineTornSticker({
  sticker,
  slideIndex,
  placement = "top",
}: InlineTornStickerProps) {
  const restTilt = slideIndex % 2 === 0 ? -5 : 5;
  const delay = placement === "top" ? 0.08 : 0.42;
  const stickerPath = `./assets/stickers/${sticker}.jpg`;
  const resolvedStickerSrc = useMemo(() => mediaVault.resolve(stickerPath), [stickerPath]);

  return (
    <motion.div
      className={`torn-sticker-card inline-sticker-${placement}`}
      aria-hidden="true"
      initial={{
        opacity: 0,
        scale: 0.84,
        y: placement === "top" ? -14 : 14,
        rotate: restTilt * 1.6,
      }}
      animate={{
        opacity: 0.96,
        scale: 1,
        y: 0,
        rotate: restTilt,
      }}
      transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="sticker-mini-tape"
        initial={{ opacity: 0, x: "-50%", scaleX: 0.2, rotateZ: -3 }}
        animate={{ opacity: 1, x: "-50%", scaleX: 1, rotateZ: -3 }}
        transition={{ duration: 0.32, delay: delay + 0.16 }}
      />
      <div className="torn-paper-cutout">
        <img src={resolvedStickerSrc} data-asset-src={stickerPath} alt="" />
      </div>
    </motion.div>
  );
}
