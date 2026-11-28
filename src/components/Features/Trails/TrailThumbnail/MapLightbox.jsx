import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { Alert, Loader } from "@/components/UI/Index";
import { useBackfillPreview, useTrailTrack } from "@/hooks/useTrails";
import { localized } from "@/components/Utils/localized";
import { TrackMap } from "../TrackMap/TrackMap";
import styles from "./TrailThumbnail.module.css";

// გადიდებული რუკა: სრული ტრეკი (1 წაკითხვა, მხოლოდ გახსნისას; შემდეგ ქეშიდან)
export function MapLightbox({ trail, onClose }) {
  const { t, i18n } = useTranslation();
  const { data: track, isLoading, isError } = useTrailTrack(trail.id);
  const [selectedWaypoint, setSelectedWaypoint] = useState(null);
  const onCloseRef = useRef(onClose);
  const title = localized(trail.title, i18n.resolvedLanguage).text;

  useBackfillPreview(trail, track);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return createPortal(
    <div className={styles.overlay} onMouseDown={onClose}>
      <div
        className={styles.lightbox}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button type="button" className={styles.close} onClick={onClose} aria-label={t("modal.close")}>
          <X size={18} />
        </button>

        {track?.coords ? (
          <TrackMap
            coords={track.coords}
            waypoints={track.waypoints}
            selectedWaypoint={selectedWaypoint}
            onSelectWaypoint={setSelectedWaypoint}
          />
        ) : isError || (!isLoading && !track) ? (
          <div className={styles.state}>
            <Alert variant="error">{t("trailPage.trackError")}</Alert>
          </div>
        ) : (
          <div className={styles.state}>
            <Loader />
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}