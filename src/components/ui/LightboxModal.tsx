import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { mediaVault } from "../../utils/mediaVault";

export interface LightboxMedia {
  type?: "image" | "video";
  src: string;
  poster?: string;
  silent?: boolean;
  muted?: boolean;
  aspectRatio?: number;
  caption: string;
  subCaption?: string;
}

interface LightboxModalProps {
  media: LightboxMedia | null;
  onClose: () => void;
  onVideoAudioActive?: (active: boolean) => void;
}

/**
 * Zooms the actual textured Polaroid paper frame (outer archival cream border,
 * paper texture, beveled shadow, and handwritten caption) toward the camera
 * after the wall tape has peeled off.
 */
export function LightboxModal({ media, onClose, onVideoAudioActive }: LightboxModalProps) {
  const [detectedRatio, setDetectedRatio] = useState<number>(media?.aspectRatio ?? 1);

  useEffect(() => {
    if (media?.aspectRatio) {
      setDetectedRatio(media.aspectRatio);
    }
    const isAudible = Boolean(media?.type === "video" && !media.silent && !media.muted);
    onVideoAudioActive?.(isAudible);
    return () => {
      onVideoAudioActive?.(false);
    };
  }, [media, onVideoAudioActive]);

  useEffect(() => {
    if (!media) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [media, onClose]);

  const safeRatio = Math.max(0.38, Math.min(2.8, media?.aspectRatio ?? detectedRatio ?? 1));
  const resolvedSrc = useMemo(() => mediaVault.resolve(media?.src), [media?.src]);
  const resolvedPoster = useMemo(() => mediaVault.resolve(media?.poster), [media?.poster]);

  return (
    <AnimatePresence>
      {media && (
        <motion.div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={media.type === "video" ? "Zoomed video Polaroid" : "Zoomed photo Polaroid"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close zoomed Polaroid"
            onClick={onClose}
          >
            ✕
          </button>

          <motion.div
            className="polaroid-card-frame lightbox-polaroid-frame"
            initial={{ opacity: 0, scale: 0.62, y: 26, rotateZ: -2.5 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateZ: 0 }}
            exit={{ opacity: 0, scale: 0.66, y: 18, rotateZ: 1.5 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="polaroid-photo-window lightbox-polaroid-window"
              style={{ "--lb-ratio": safeRatio } as CSSProperties}
            >
              {media.type === "video" ? (
                <video
                  className="polaroid-photo-img"
                  src={resolvedSrc}
                  poster={resolvedPoster}
                  data-asset-src={media.src}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  muted={Boolean(media.silent || media.muted)}
                  onVolumeChange={(e) => {
                    const el = e.currentTarget;
                    onVideoAudioActive?.(Boolean(!media.silent && !el.muted && el.volume > 0));
                  }}
                  loop
                />
              ) : (
                <img
                  className="polaroid-photo-img"
                  src={resolvedSrc}
                  data-asset-src={media.src}
                  alt={media.caption}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth > 0 && img.naturalHeight > 0 && !media.aspectRatio) {
                      setDetectedRatio(img.naturalWidth / img.naturalHeight);
                    }
                  }}
                />
              )}
              <div className="photo-glare" aria-hidden="true" />
            </div>

            {media.caption && (
              <p className="polaroid-hand-caption lightbox-hand-caption">
                {media.caption}
              </p>
            )}
            {media.subCaption && (
              <p className="polaroid-location-caption lightbox-location-caption">
                {media.subCaption}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
