import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MapContainer, Polyline, TileLayer, useMap } from "react-leaflet";
import { useTranslation } from "react-i18next";
import { Maximize2 } from "lucide-react";
import { BASE_LAYERS, DEFAULT_LAYER } from "@/components/Utils/mapLayers";
import { decodePreview } from "@/components/Utils/geometry";
import { MapLightbox } from "./MapLightbox";
import styles from "./TrailThumbnail.module.css";

const LAYER = BASE_LAYERS.find((l) => l.id === DEFAULT_LAYER);
const LINE = { color: "#d9480f", weight: 3.5, lineCap: "round", lineJoin: "round" };
const CASING = { color: "#fff", weight: 7, opacity: 1, lineCap: "round", lineJoin: "round" };
const PADDING = [14, 14];

// ზომის გაზომვის შემდეგ ვაცენტრებთ: bounds prop-ით Leaflet ზოგჯერ 0-ზომის კონტეინერზე ითვლის
function FitTrack({ bounds }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    map.fitBounds(bounds, { padding: PADDING, animate: false });
  }, [map, bounds]);
  return null;
}

// სტატიკური მინი-რუკა: trail.preview (დოკუმენტშივეა) + trail.bounds. Firestore-ის დამატებითი წაკითხვა არ არის
export function TrailThumbnail({ trail }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const positions = useMemo(() => (trail.preview ? decodePreview(trail.preview) : null), [trail.preview]);
  // ხაზის არსებობისას მის მიხედვით, თორემ ბილიკის bounds-ით
  const bounds = useMemo(() => {
    if (positions?.length) return positions;
    const b = trail.bounds;
    return b ? [[b.s, b.w], [b.n, b.e]] : null;
  }, [positions, trail.bounds]);

  return (
    <>
      <button
        type="button"
        className={styles.thumb}
        onClick={() => setOpen(true)}
        aria-label={t("myTrails.enlargeMap")}
      >
        {bounds && (
          <MapContainer
            key={trail.preview ? "line" : "bounds"}
            center={[42.3, 43.4]}
            zoom={7}
            className={styles.map}
            zoomControl={false}
            rotateControl={false}
            shiftKeyRotate={false}
            attributionControl={false}
            dragging={false}
            scrollWheelZoom={false}
            doubleClickZoom={false}
            touchZoom={false}
            boxZoom={false}
            keyboard={false}
          >
            <TileLayer
              url={LAYER.url}
              maxNativeZoom={LAYER.maxNativeZoom}
              maxZoom={LAYER.maxZoom}
              className={styles.tiles}
            />
            <FitTrack bounds={bounds} />
            {positions && (
              <>
                <Polyline positions={positions} pathOptions={CASING} interactive={false} />
                <Polyline positions={positions} pathOptions={LINE} interactive={false} />
              </>
            )}
          </MapContainer>
        )}
        <span className={styles.expand} aria-hidden="true">
          <Maximize2 size={16} />
        </span>
      </button>

      {open && <MapLightbox trail={trail} onClose={close} />}
    </>
  );
}