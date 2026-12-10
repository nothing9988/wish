import type { SlideMood } from "../../config/birthdayConfig";

interface SunlitWallBackdropProps {
  mood: SlideMood;
}

export function SunlitWallBackdrop({ mood }: SunlitWallBackdropProps) {
  return (
    <div className={`photo-wall-backdrop mood-${mood}`} aria-hidden="true">
      <img
        src="./assets/bg/sunlit-wall.jpg"
        alt=""
        className="photo-wall-img"
      />
      {/* Subtle mood color-temperature glaze per scroll chapter */}
      <div className="photo-wall-mood-glaze" />
      {/* Gentle bottom-half legibility gradient for ivory text */}
      <div className="photo-wall-vignette" />
    </div>
  );
}
