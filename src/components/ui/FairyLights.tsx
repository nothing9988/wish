import { motion } from "framer-motion";

interface FairyLightsProps {
  lit: boolean;
  dimmed?: boolean;
}

const BULBS = [
  { x: 6, y: 18, delay: 0.02, warm: true },
  { x: 17, y: 27, delay: 0.09, warm: false },
  { x: 29, y: 31, delay: 0.16, warm: true },
  { x: 42, y: 32, delay: 0.22, warm: false },
  { x: 55, y: 30, delay: 0.28, warm: true },
  { x: 68, y: 26, delay: 0.34, warm: false },
  { x: 81, y: 20, delay: 0.4, warm: true },
  { x: 93, y: 12, delay: 0.46, warm: false },
];

export function FairyLights({ lit, dimmed = false }: FairyLightsProps) {
  return (
    <div
      className={`fairy-lights-wrap ${dimmed ? "is-dimmed" : ""}`}
      aria-hidden="true"
    >
      <svg className="fairy-wire-svg" viewBox="0 0 100 42" preserveAspectRatio="none">
        <path
          d="M -2 10 Q 45 44 102 6"
          fill="none"
          stroke="rgba(255, 224, 178, 0.22)"
          strokeWidth="0.35"
        />
      </svg>

      {BULBS.map((b, idx) => (
        <motion.span
          key={idx}
          className={`fairy-bulb ${b.warm ? "is-warm" : "is-champagne"}`}
          style={{ left: `${b.x}%`, top: `${b.y}%` }}
          initial={{ opacity: 0.14, scale: 0.75 }}
          animate={
            lit
              ? {
                  opacity: [0.78, 1, 0.84],
                  scale: [1, 1.12, 1],
                }
              : { opacity: 0.14, scale: 0.75 }
          }
          transition={{
            delay: lit ? b.delay : 0,
            duration: 2.8 + (idx % 3) * 0.6,
            repeat: lit ? Infinity : 0,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
