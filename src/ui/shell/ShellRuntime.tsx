// ShellRuntime.tsx — island client:idle duy nhất của shell công khai/admin (ADR-0005, v6 Phase 2).
// Gồm: SystemPalette (tìm kiếm + lệnh), NotificationCenter (khi đăng nhập), DialogHost,
// ToastHost, và WMHost CHỈ khi wm=true (admin/cửa sổ tiện ích).
import React, { useCallback, useEffect, useState } from "react";
import { DialogHost } from "../wm95/DialogHost";
import { WMHost } from "../wm95/WMHost";
import { SystemPalette } from "./SystemPalette";
import { ToastHost } from "./ToastHost";
import { NotificationCenter } from "./NotificationCenter";
import "./defaultCommands";

export interface ShellRuntimeProps {
  role?: "public" | "auth" | "admin";
  userId?: string | null;
  wm?: boolean;
}

export const ShellRuntime: React.FC<ShellRuntimeProps> = ({ role = "public", userId = null, wm = false }) => {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Mọi nút SSR phát data-shell-action="search|palette|notifications" — một listener duy nhất
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-shell-action]") as HTMLElement | null;
      if (!el) return;
      const action = el.getAttribute("data-shell-action");
      if (action === "search" || action === "palette") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (action === "notifications") {
        e.preventDefault();
        setNotifOpen((v) => !v);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const closeNotif = useCallback(() => setNotifOpen(false), []);

  return (
    <>
      <SystemPalette open={paletteOpen} onOpen={openPalette} onClose={closePalette} role={role} />
      {userId && <NotificationCenter open={notifOpen} userId={userId} onClose={closeNotif} />}
      <DialogHost />
      <ToastHost />
      {wm && <WMHost />}
    </>
  );
};

export default ShellRuntime;
