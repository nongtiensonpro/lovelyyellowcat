// NotificationCenter.tsx — bảng thông báo người dùng (một bản duy nhất trong ShellRuntime).
// Thay cho 2 NotificationBell client:load cũ trong HeaderNav (ADR-0005 v6 Phase 2).
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabaseBrowser";

interface Notification {
  id: string;
  type: "comment_reply" | "submission_approved" | "submission_rejected" | "badge_earned";
  payload: {
    message?: string;
    article_id?: string;
    comment_id?: string;
    sender_name?: string;
  };
  is_read: boolean;
  created_at: string;
}

export interface NotificationCenterProps {
  open: boolean;
  userId?: string | null;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ open, userId = null, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    if (!userId) return;
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("recipient", userId)
        .order("created_at", { ascending: false })
        .limit(20);
      if (!error && data) setNotifications(data as Notification[]);
    } catch {
      /* chưa cấu hình Supabase hoặc mất mạng — giữ danh sách cũ */
    }
  }, [userId]);

  // Tải khi mở lần đầu
  useEffect(() => {
    if (open && userId) void fetchNotifications();
  }, [open, userId, fetchNotifications]);

  // Realtime khi panel mở (không phát âm thanh tự động)
  useEffect(() => {
    if (!open || !userId) return;
    let cancelled = false;
    let channel: ReturnType<ReturnType<typeof getSupabaseBrowserClient>["channel"]> | null = null;
    try {
      const supabase = getSupabaseBrowserClient();
      channel = supabase
        .channel(`notifications:${userId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications", filter: `recipient=eq.${userId}` },
          (payload) => {
            if (cancelled) return;
            setNotifications((prev) => [payload.new as Notification, ...prev]);
          },
        )
        .subscribe();
    } catch {
      /* ignore */
    }
    return () => {
      cancelled = true;
      try {
        if (channel) getSupabaseBrowserClient().removeChannel(channel);
      } catch {
        /* ignore */
      }
    };
  }, [open, userId]);

  // Esc + click ngoài để đóng
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current && !panelRef.current.contains(t)) {
        // click vào nút mở thì ShellRuntime tự toggle
        if ((t instanceof Element) && t.closest("[data-shell-action='notifications']")) return;
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, onClose]);

  if (!open || !userId) return null;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_read", notification_id: id }),
      });
      if (res.ok) setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch {
      /* ignore */
    }
  };

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (unreadIds.length === 0) return;
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_all_read" }),
      });
      if (res.ok) setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      ref={panelRef}
      className="fixed top-16 right-2 sm:right-4 w-[min(20rem,calc(100vw-1rem))] win95-container bg-win-gray font-retro text-black z-modal shadow-2xl"
      role="dialog"
      aria-label="Trung tâm thông báo"
    >
      <div className="win95-header">
        <span>NOTIFICATION_CENTER.EXE</span>
        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={markAllAsRead}
            className="win95-btn text-[10px] font-bold py-0 px-1 text-black"
            title="Đánh dấu tất cả đã đọc"
          >
            Đọc tất cả
          </button>
          <button type="button" onClick={onClose} className="win95-btn text-[10px] font-bold py-0 px-1.5" aria-label="Đóng thông báo">
            ✕
          </button>
        </span>
      </div>

      <div className="p-1 bg-white border border-win-dark max-h-72 overflow-y-auto space-y-1">
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-win-darkest text-[10px]">
            <span className="text-2xl block mb-1" aria-hidden="true">📼</span>
            HỘP THƯ RỖNG. CHƯA CÓ THÔNG BÁO.
          </div>
        ) : (
          notifications.map((notif) => {
            let messageText = "";
            let linkUrl = "";
            if (notif.type === "comment_reply") {
              messageText = `✦ ${notif.payload.sender_name || "Thành viên"} đã phản hồi bình luận của bạn!`;
              linkUrl = `/articles/${notif.payload.article_id}`;
            } else if (notif.type === "submission_approved") {
              messageText = `🟢 ${notif.payload.message || "Tác phẩm nghệ thuật đã được phê duyệt!"}`;
              linkUrl = `/submit`;
            } else if (notif.type === "submission_rejected") {
              messageText = `🔴 ${notif.payload.message || "Tác phẩm chưa được phê duyệt."}`;
              linkUrl = `/submit`;
            } else if (notif.type === "badge_earned") {
              messageText = "👑 CHÚC MỪNG! Bạn vừa nhận được một Huy chương hoài cổ mới!";
              linkUrl = `/`;
            }
            return (
              <div
                key={notif.id}
                className={`p-2 border border-dotted border-win-dark/30 flex flex-col justify-between text-[10px] ${
                  !notif.is_read ? "bg-vapor-pink/10 font-bold border-l-2 border-l-vapor-pink" : "bg-white"
                }`}
              >
                <div className="flex justify-between items-start gap-1">
                  {linkUrl ? (
                    <a href={linkUrl} onClick={() => markAsRead(notif.id)} className="text-black no-underline hover:underline flex-1 leading-normal">
                      {messageText}
                    </a>
                  ) : (
                    <span className="text-black flex-1 leading-normal">{messageText}</span>
                  )}
                  {!notif.is_read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(notif.id)}
                      className="win95-btn text-[10px] py-0 px-1 font-bold shrink-0 self-start"
                      title="Đánh dấu đã đọc"
                    >
                      ✔
                    </button>
                  )}
                </div>
                <span className="text-[10px] text-win-darkest mt-1 font-mono self-end" suppressHydrationWarning>
                  {new Date(notif.created_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="p-1.5 bg-win-gray border-t border-white text-[10px] text-win-darkest text-center">
        {unreadCount > 0 ? `${unreadCount} chưa đọc` : "Không có thông báo mới"}
      </div>
    </div>
  );
};

export default NotificationCenter;
