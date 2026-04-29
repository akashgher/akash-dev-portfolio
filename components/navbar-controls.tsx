"use client";

import { useEffect, useState } from "react";
import { Pin, PinOff, UserRound } from "lucide-react";
import { MagneticIconButton, MagneticIconLink } from "@/components/magnetic-icon";
import { ThemeModeToggle } from "@/components/theme-mode-toggle";

export function NavbarControls({
  initialMode,
  showAdminLink,
}: {
  initialMode: "light" | "dark";
  showAdminLink: boolean;
}) {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("sky-navbar-pinned") === "true";
    setPinned(stored);
    document.documentElement.dataset.navPinned = String(stored);
  }, []);

  function togglePinned() {
    const next = !pinned;
    setPinned(next);
    window.localStorage.setItem("sky-navbar-pinned", String(next));
    document.documentElement.dataset.navPinned = String(next);
  }

  return (
    <div className="nav-actions" aria-label="Site actions">
      <MagneticIconButton
        onClick={togglePinned}
        className={pinned ? "site-action-active" : ""}
        aria-label={pinned ? "Unpin navbar" : "Pin navbar"}
        title={pinned ? "Unpin navbar" : "Pin navbar"}
      >
        {pinned ? (
          <PinOff size={18} strokeWidth={2.25} aria-hidden="true" />
        ) : (
          <Pin size={18} strokeWidth={2.25} aria-hidden="true" />
        )}
      </MagneticIconButton>

      <ThemeModeToggle initialMode={initialMode} />

      {showAdminLink ? (
        <MagneticIconLink href="/admin" ariaLabel="Open profile and admin dashboard" title="Profile / Admin">
          <UserRound size={18} strokeWidth={2.25} aria-hidden="true" />
        </MagneticIconLink>
      ) : null}
    </div>
  );
}
