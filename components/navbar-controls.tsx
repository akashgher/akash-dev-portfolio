"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pin, PinOff, UserRound, Settings, RotateCcw, Maximize, Minimize } from "lucide-react";
import { MagneticIconButton, MagneticIconLink } from "@/components/magnetic-icon";
import { ThemeModeToggle } from "@/components/theme-mode-toggle";
import { cn } from "@/lib/utils";

export function NavbarControls({
  initialMode,
  showAdminLink,
}: {
  initialMode: "light" | "dark";
  showAdminLink: boolean;
}) {
  const [pinned, setPinned] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [fullWidth, setFullWidth] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("sky-navbar-pinned");
    if (stored !== null) {
      const isPinned = stored === "true";
      setPinned(isPinned);
      document.documentElement.dataset.navPinned = String(isPinned);
    } else {
      setPinned(true);
      document.documentElement.dataset.navPinned = "true";
    }

    const storedFullWidth = window.localStorage.getItem("sky-full-width");
    if (storedFullWidth !== null) {
      const isFullWidth = storedFullWidth === "true";
      setFullWidth(isFullWidth);
      document.documentElement.dataset.fullWidth = String(isFullWidth);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuOpen && !(event.target as Element).closest('.relative')) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  function togglePinned() {
    const next = !pinned;
    setPinned(next);
    window.localStorage.setItem("sky-navbar-pinned", String(next));
    document.documentElement.dataset.navPinned = String(next);
    setMenuOpen(false);
  }

  function toggleFullWidth() {
    const next = !fullWidth;
    setFullWidth(next);
    window.localStorage.setItem("sky-full-width", String(next));
    document.documentElement.dataset.fullWidth = String(next);
    setMenuOpen(false);
  }

  function resetSettings() {
    setPinned(true);
    setFullWidth(false);
    window.localStorage.setItem("sky-navbar-pinned", "true");
    window.localStorage.setItem("sky-full-width", "false");
    document.documentElement.dataset.navPinned = "true";
    document.documentElement.dataset.fullWidth = "false";
    setMenuOpen(false);
  }

  return (
    <div className="nav-actions" aria-label="Site actions">
      <div className="relative">
        <MagneticIconButton
          onClick={() => setMenuOpen(!menuOpen)}
          className={menuOpen ? "site-action-active" : ""}
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={18} strokeWidth={2.25} aria-hidden="true" />
        </MagneticIconButton>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full right-0 mt-2 w-48 rounded-md bg-[color:var(--shell-header)] border border-white/10 shadow-lg z-50"
            >
              <ul className="p-2 space-y-1">
                <li>
                  <button
                    onClick={togglePinned}
                    className={cn(
                      "flex items-center w-full p-2 rounded-md text-left hover:bg-white/10 transition-colors",
                      pinned ? "bg-white/10" : ""
                    )}
                    aria-label={pinned ? "Unpin navbar" : "Pin navbar"}
                    title={pinned ? "Unpin navbar" : "Pin navbar"}
                  >
                    {pinned ? (
                      <PinOff size={18} strokeWidth={2.25} aria-hidden="true" />
                    ) : (
                      <Pin size={18} strokeWidth={2.25} aria-hidden="true" />
                    )}
                    <span className="ml-2">{pinned ? "Unpin navbar" : "Pin navbar"}</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={toggleFullWidth}
                    className={cn(
                      "flex items-center w-full p-2 rounded-md text-left hover:bg-white/10 transition-colors",
                      fullWidth ? "bg-white/10" : ""
                    )}
                    aria-label={fullWidth ? "Contained width" : "Full width"}
                    title={fullWidth ? "Contained width" : "Full width"}
                  >
                    {fullWidth ? (
                      <Minimize size={18} strokeWidth={2.25} aria-hidden="true" />
                    ) : (
                      <Maximize size={18} strokeWidth={2.25} aria-hidden="true" />
                    )}
                    <span className="ml-2">{fullWidth ? "Contained width" : "Full width"}</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={resetSettings}
                    className="flex items-center w-full p-2 rounded-md text-left hover:bg-white/10 transition-colors"
                    aria-label="Reset settings"
                    title="Reset settings"
                  >
                    <RotateCcw size={18} strokeWidth={2.25} aria-hidden="true" />
                    <span className="ml-2">Reset settings</span>
                  </button>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ThemeModeToggle initialMode={initialMode} />

      <MagneticIconLink href={showAdminLink ? "/admin" : "/login"} ariaLabel={showAdminLink ? "Open admin dashboard" : "Login"} title={showAdminLink ? "Admin" : "Login"}>
        <UserRound size={18} strokeWidth={2.25} aria-hidden="true" />
      </MagneticIconLink>
    </div>
  );
}
