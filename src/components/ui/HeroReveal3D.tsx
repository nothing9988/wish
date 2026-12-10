import { useMemo } from "react";
import { motion } from "framer-motion";
import { WrittenText } from "./WrittenText";
import { mediaVault } from "../../utils/mediaVault";

interface HeroReveal3DProps {
  greetingPrefix: string;
  friendName: string;
  showHeart: boolean;
}

export function HeroReveal3D({
  greetingPrefix,
  friendName,
  showHeart,
}: HeroReveal3DProps) {
  const words = greetingPrefix.trim().split(/\s+/);
  const wordDelayBase = 0.08;
  const charStep = 0.042;

  // Calculate exact sequential delay so Happy -> Birthday -> Yashi -> Torn Heart write smoothly one after another
  let cursorDelay = wordDelayBase;
  const wordTimings = words.map((word) => {
    const start = cursorDelay;
    cursorDelay += word.length * charStep + 0.08;
    return { word, start };
  });

  const nameDelay = cursorDelay + 0.05;
  const heartDelay = nameDelay + friendName.length * charStep + 0.12;
  const heartStickerSrc = useMemo(() => mediaVault.resolve("./assets/stickers/hearts.jpg"), []);

  return (
    <motion.div
      className="hero-below-clock"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: -26,
        scale: 0.96,
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      <h1 className="hero-written-title">
        {wordTimings.map(({ word, start }, idx) => (
          <WrittenText
            key={`${word}-${idx}`}
            segments={[{ text: word, size: "lg" }]}
            baseDelay={start}
            charStep={charStep}
            className="hero-written-prefix"
          />
        ))}

        <div className="hero-name-heart-row">
          <WrittenText
            segments={[{ text: friendName, emphasis: true, size: "xl" }]}
            baseDelay={nameDelay}
            charStep={charStep}
            showFlourish
            className="hero-written-name"
          />

          {showHeart && (
            <motion.div
              className="hero-torn-heart-sticker"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6, y: 12, rotate: -14 }}
              animate={{
                opacity: 1,
                scale: [0.6, 1.08, 1],
                y: 0,
                rotate: 6,
              }}
              transition={{
                duration: 0.55,
                delay: heartDelay,
                ease: [0.34, 1.45, 0.64, 1],
              }}
            >
              <div className="hero-heart-mini-tape" />
              <div className="hero-torn-heart-cutout">
                <img
                  src={heartStickerSrc}
                  data-asset-src="./assets/stickers/hearts.jpg"
                  alt=""
                />
              </div>
            </motion.div>
          )}
        </div>
      </h1>
    </motion.div>
  );
}
