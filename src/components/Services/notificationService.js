import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";

export const NOTIFICATIONS_LIMIT = 30;

const notificationsRef = (uid) => collection(db, "users", uid, "notifications");

/**
 * მოდერაციის შეტყობინება ავტორს — ადმინის batch-ში ემატება (ბილიკის სტატუსთან ერთად ინახება ან არცერთი)
 * type: "trailPublished" | "trailRejected"
 */
export function addModerationNotification(batch, trail, { type, reason }) {
  if (!trail.authorId) return; // წაშლილი ანგარიშის ბილიკი: ავტორი აღარ არსებობს
  batch.set(doc(notificationsRef(trail.authorId)), {
    type,
    trailId: trail.id,
    trailTitle: trail.title ?? {},
    ...(reason && { reason }),
    read: false,
    createdAt: serverTimestamp(),
  });
}

// ცოცხალი სია: ახალი შეტყობინება გვერდის განახლების გარეშე ჩნდება
export function subscribeNotifications(uid, onData, onError) {
  const q = query(notificationsRef(uid), orderBy("createdAt", "desc"), limit(NOTIFICATIONS_LIMIT));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export async function markNotificationsRead(uid, ids) {
  if (!ids.length) return;
  const batch = writeBatch(db);
  ids.forEach((id) => batch.update(doc(notificationsRef(uid), id), { read: true }));
  await batch.commit();
}