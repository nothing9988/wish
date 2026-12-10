import { AnimatePresence, motion } from "framer-motion";
import { WrittenText } from "./WrittenText";

interface StickyWishHeaderProps {
  eyebrow?: string;
  leadPrefix?: string;
  dimAnchor?: boolean;
}

/**
 * Persistent top anchor rendered across the entire Wishes section (`WISH 01`..`04`).
 * Keeps "I wish" stationary on the wall while the continuation underneath swaps on scroll.
 */
export function StickyWishHeader({
  eyebrow,
  leadPrefix,
  dimAnchor = false,
}: StickyWishHeaderProps) {
  return (
    <motion.header
      className="sticky-wish-header"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16, transition: { duration: 0.22 } }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {eyebrow && (
        <div className="sticky-wish-pill">
          <AnimatePresence mode="wait">
            <motion.span
              key={eyebrow}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {eyebrow}
            </motion.span>
          </AnimatePresence>
        </div>
      )}

      <div className="sticky-wish-lead-slot">
        <AnimatePresence mode="wait">
          {leadPrefix && (
            <motion.div
              key={leadPrefix}
              className="sticky-wish-lead"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <WrittenText
                segments={[{ text: leadPrefix, size: "md" }]}
                baseDelay={0.08}
                charStep={0.024}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        className="sticky-i-wish-lock"
        animate={{ opacity: dimAnchor ? 0.62 : 1 }}
        transition={{ duration: 0.28 }}
      >
        <WrittenText
          segments={[{ text: "I wish", emphasis: true, size: "xl" }]}
          baseDelay={0.14}
          charStep={0.04}
        />
      </motion.div>

      <div className="sticky-wish-divider" aria-hidden="true" />
    </motion.header>
  );
}
