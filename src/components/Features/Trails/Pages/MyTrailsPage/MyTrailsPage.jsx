import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Pencil, Upload } from "lucide-react";
import { Alert, Button, Loader } from "@/components/UI/Index";
import { useMyTrails } from "@/hooks/useTrails";
import { localized } from "@/components/Utils/localized";
import styles from "./MyTrailsPage.module.css";
import { TrailThumbnail } from "../../TrailThumbnail/TrailThumbnail";
const STATUSES = ["published", "pending", "rejected"];

function MyTrailRow({ trail, dateFormat }) {
  const { t, i18n } = useTranslation();
  const title = localized(trail.title, i18n.resolvedLanguage);
  const [firstPlace, ...otherPlaces] = trail.municipalities ?? [];
  const date = trail.createdAt?.toDate?.();

  return (
    <li className={styles.row}>
     <TrailThumbnail trail={trail} />
      <div className={styles.info}>
        <Link to={`/trails/${trail.id}`} className={styles.trailTitle} lang={title.lang ?? undefined}>
          {title.text || t("myTrails.untitled")}
        </Link>

        <p className={styles.meta}>
          {t(`activities.${trail.activity}`)} · {trail.distanceKm?.toFixed(1)} {t("units.km")}
          {firstPlace && (
            <>
              {" · "}
              {t(`municipalities.${firstPlace}`)}
              {otherPlaces.length > 0 && ` +${otherPlaces.length}`}
            </>
          )}
          {date && ` · ${dateFormat.format(date)}`}
        </p>

        {trail.status === "pending" && <p className={styles.pendingNote}>{t("myTrails.pendingNote")}</p>}

        {trail.status === "rejected" && trail.rejectReason && (
          <p className={styles.reason}>
            <strong>{t("myTrails.reason")}</strong> {trail.rejectReason}
          </p>
        )}
      </div>

      {trail.status === "rejected" && (
        // რედაქტირების რეჟიმი (/trails/:id/edit) შემდეგ ნაბიჯზე
        <Button variant="outline" disabled title={t("myTrails.editSoon")} className={styles.editBtn}>
          <Pencil size={14} /> {t("myTrails.edit")}
        </Button>
      )}
    </li>
  );
}

// ავტორის ბილიკები სტატუსის ტაბებით (URL-ში ?status=). ერთი მოთხოვნა, დაყოფა კლიენტზე
export function MyTrailsPage() {
  const { t, i18n } = useTranslation();
  const [params, setParams] = useSearchParams();
  const status = STATUSES.includes(params.get("status")) ? params.get("status") : "published";
  const { data: trails, isLoading, isError } = useMyTrails();

  const counts = useMemo(
    () => Object.fromEntries(STATUSES.map((s) => [s, trails?.filter((tr) => tr.status === s).length ?? 0])),
    [trails],
  );
  const list = useMemo(() => trails?.filter((tr) => tr.status === status) ?? [], [trails, status]);

  const lang = i18n.resolvedLanguage;
  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(lang === "ka" ? "ka-GE" : "en-GB", { dateStyle: "medium" }),
    [lang],
  );

  function renderList() {
    if (isLoading) return <Loader />;
    if (isError) return <Alert variant="error">{t("myTrails.loadError")}</Alert>;
    if (!trails.length) {
      return (
        <div className={styles.empty}>
          <p>{t("myTrails.emptyAll")}</p>
          <Link to="/upload" className={styles.uploadLink}>
            <Upload size={16} /> {t("nav.upload")}
          </Link>
        </div>
      );
    }
    if (!list.length) return <p className={styles.empty}>{t(`myTrails.empty.${status}`)}</p>;

    return (
      <ul className={styles.list}>
      
        {list.map((trail) => (
          <MyTrailRow key={trail.id} trail={trail} dateFormat={dateFormat} />
        ))}
      </ul>
    );
  }

  return (
    <div className={styles.page}>
      <title>{`${t("myTrails.title")} — GPS Tracks`}</title>
      <h1 className={styles.title}>{t("myTrails.title")}</h1>

      <div className={styles.tabs} role="tablist">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={s === status}
            className={`${styles.tab} ${s === status ? styles.activeTab : ""}`}
            onClick={() => setParams(s === "published" ? {} : { status: s }, { replace: true })}
          >
            {t(`myTrails.tabs.${s}`)}
            {trails && (
              <span className={`${styles.count} ${s === "rejected" && counts.rejected ? styles.countAlert : ""}`}>
                {counts[s]}
              </span>
            )}
          </button>
        ))}
      </div>

      {renderList()}
    </div>
  );
}