import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Ban, CircleCheck } from "lucide-react";
import Modal from "@/components/UI/Modal/Modal";
import { localized } from "@/components/Utils/localized";
import { markNotificationsRead } from "@/components/Services/notificationService";
import styles from "./UserMenu.module.css";

const ICONS = { trailPublished: CircleCheck, trailRejected: Ban };
const UNITS = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

// „2 საათის წინ“ / „2 hours ago“
function timeAgo(timestamp, lang) {
  if (!timestamp) return "";
  const seconds = (timestamp.toMillis() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(0, "minute");
}

/**
 * გახსნისას წაუკითხავები წაკითხულად ინიშნება,
 * მაგრამ ამ გახსნისას მაინც გამოკვეთილად ჩანს (რომ მომხმარებელმა დაინახოს, რა არის ახალი)
 */
export default function NotificationsModal({ uid, notifications, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const [newIds] = useState(() => new Set(notifications.filter((n) => !n.read).map((n) => n.id)));

  useEffect(() => {
    markNotificationsRead(uid, [...newIds]).catch((err) => console.error("Mark read:", err));
  }, [uid, newIds]);

  return (
    <Modal onClose={onClose} title={t("notifications.title")}>
      {notifications.length === 0 ? (
        <p className={styles.empty}>{t("notifications.empty")}</p>
      ) : (
        <ul className={styles.notifications}>
          {notifications.map((n) => {
            const Icon = ICONS[n.type] ?? CircleCheck;
            const title = localized(n.trailTitle, lang);
            return (
              <li key={n.id}>
                <Link
                  to={`/trails/${n.trailId}`}
                  className={`${styles.notification} ${newIds.has(n.id) ? styles.unread : ""}`}
                  data-type={n.type}
                  onClick={onClose}
                >
                  <Icon size={20} className={styles.notificationIcon} aria-hidden="true" />
                  <span className={styles.notificationBody}>
                    <span>
                      {t(`notifications.${n.type}`)}: <strong lang={title.lang ?? undefined}>{title.text}</strong>
                    </span>
                    {n.reason && (
                      <span className={styles.notificationReason}>
                        {t("notifications.reason", { reason: n.reason })}
                      </span>
                    )}
                    <span className={styles.notificationTime}>{timeAgo(n.createdAt, lang)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}