import { useEffect, useState } from "react";
import { subscribeNotifications } from "@/components/Services/notificationService";

// { notifications, unread, error } — ერთი გამოწერა მომხმარებლის მენიუში
export function useNotifications(uid) {
  const [state, setState] = useState({ uid: null, notifications: [], error: null });

  useEffect(() => {
    if (!uid) return;
    return subscribeNotifications(
      uid,
      (notifications) => setState({ uid, notifications, error: null }),
      (error) => {
        console.error("Notifications:", error);
        setState((s) => ({ ...s, uid, error }));
      },
    );
  }, [uid]);

  // სხვა მომხმარებლის ძველი სია არ გამოჩნდეს (გასვლა/შესვლა)
  const notifications = state.uid === uid ? state.notifications : [];
  return {
    notifications,
    unread: notifications.filter((n) => !n.read).length,
    error: state.uid === uid ? state.error : null,
  };
}