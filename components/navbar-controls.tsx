"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pin, UserRound, Settings, RotateCcw, BookMarked, Maximize2, Minimize2, X, LayoutGrid } from "lucide-react";
import { MagneticIconButton, MagneticIconLink } from "@/components/magnetic-icon";
import { ThemeModeToggle } from "@/components/theme-mode-toggle";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

/* ── Reusable toggle row ─────────────────────────────────────────── */
function ToggleRow({
  label,
  description,
  enabled,
  onToggle,
  icon,
}: {
  label: string;
  description?: string;
  enabled: boolean;
  onToggle: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-white/[0.04] group"
    >
      <div className="flex items-center gap-3">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border transition-colors ${enabled
            ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]"
            : "border-white/10 bg-white/[0.04] text-slate-500"
          }`}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{label}</p>
          {description && <p className="text-[11px] leading-tight mt-0.5 text-slate-400">{description}</p>}
        </div>
      </div>
      {/* Toggle pill */}
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${enabled ? "bg-[color:var(--shell-accent)]" : "bg-white/15"
          }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform duration-200 ${enabled ? "translate-x-[18px]" : "translate-x-[3px]"
            }`}
        />
      </span>
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-1 pt-1 pb-1 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
      {children}
    </p>
  );
}

/* ── Main component ──────────────────────────────────────────────── */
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
  const [tocEnabled, setTocEnabled] = useState(true);
  const [categoryBarEnabled, setCategoryBarEnabled] = useState(true);

  const { data: session } = useSession();
  const [accountHref, setAccountHref] = useState("/login");

  useEffect(() => {
    const isGuest = window.localStorage.getItem("sky_guest_session") === "true";
    const isLocalUser = window.localStorage.getItem("sky_local_user") !== null;
    
    if (session || isGuest || isLocalUser) {
      setAccountHref("/account");
    } else {
      setAccountHref("/login");
    }
  }, [session]);

  useEffect(() => {
    const stored = window.localStorage.getItem("sky-navbar-pinned");
    const isPinned = stored === null ? true : stored === "true";
    setPinned(isPinned);
    document.documentElement.dataset.navPinned = String(isPinned);

    const storedFW = window.localStorage.getItem("sky-full-width");
    if (storedFW !== null) {
      const isFW = storedFW === "true";
      setFullWidth(isFW);
      document.documentElement.dataset.fullWidth = String(isFW);
    }

    const storedToc = window.localStorage.getItem("sky-toc-enabled");
    const isToc = storedToc === null ? true : storedToc === "true";
    setTocEnabled(isToc);
    document.documentElement.dataset.tocEnabled = String(isToc);

    const storedCat = window.localStorage.getItem("sky-category-bar-enabled");
    const isCat = storedCat === null ? true : storedCat === "true";
    setCategoryBarEnabled(isCat);
    document.documentElement.dataset.categoryBar = String(isCat);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuOpen && !(e.target as Element).closest("[data-settings-panel]")) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function toggle(key: string, current: boolean, setter: (v: boolean) => void, dataAttr: string) {
    const next = !current;
    setter(next);
    window.localStorage.setItem(key, String(next));
    document.documentElement.dataset[dataAttr] = String(next);
  }

  function resetSettings() {
    setPinned(true);
    setFullWidth(false);
    setTocEnabled(true);
    window.localStorage.setItem("sky-navbar-pinned", "true");
    window.localStorage.setItem("sky-full-width", "false");
    window.localStorage.setItem("sky-toc-enabled", "true");
    document.documentElement.dataset.navPinned = "true";
    document.documentElement.dataset.fullWidth = "false";
    document.documentElement.dataset.tocEnabled = "true";
  }

  return (
    <div className="nav-actions" aria-label="Site actions">
      <div className="relative" data-settings-panel>
        <MagneticIconButton
          onClick={() => setMenuOpen(!menuOpen)}
          className={cn(menuOpen ? "site-action-active" : "", "hidden md:flex")}
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={20} strokeWidth={2.5} aria-hidden="true" />
        </MagneticIconButton>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="site-settings-popover absolute top-full right-0 mt-3 w-72 z-[100] overflow-hidden rounded-[1.5rem]"
            >
              {/* Header */}
              <div className="site-settings-header flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-xl border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
                    <Settings size={13} />
                  </span>
                  <p className="text-sm font-black text-white">Display Settings</p>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="grid h-6 w-6 place-items-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Settings body */}
              <div className="p-3 space-y-1 text-white">

                {/* ── Navigation ── */}
                <SectionLabel>Navigation</SectionLabel>
                <ToggleRow
                  label="Pin Navbar"
                  description="Keep navbar always visible while scrolling"
                  enabled={pinned}
                  onToggle={() => toggle("sky-navbar-pinned", pinned, setPinned, "navPinned")}
                  icon={<Pin size={14} />}
                />

                {/* ── Layout (Desktop Only) ── */}
                <div className="hidden md:block">
                  <SectionLabel>Layout</SectionLabel>
                  <ToggleRow
                    label="Full Width"
                    description="Expand content to fill the full viewport"
                    enabled={fullWidth}
                    onToggle={() => toggle("sky-full-width", fullWidth, setFullWidth, "fullWidth")}
                    icon={fullWidth ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  />
                </div>

                {/* ── Reading ── */}
                <SectionLabel>Reading</SectionLabel>
                <ToggleRow
                  label="Category Bar"
                  description="Show topic filters on mobile"
                  enabled={categoryBarEnabled}
                  onToggle={() => toggle("sky-category-bar-enabled", categoryBarEnabled, setCategoryBarEnabled, "categoryBar")}
                  icon={<LayoutGrid size={14} />}
                />
                <ToggleRow
                  label="Table of Contents"
                  description="Show floating TOC on articles & case studies"
                  enabled={tocEnabled}
                  onToggle={() => toggle("sky-toc-enabled", tocEnabled, setTocEnabled, "tocEnabled")}
                  icon={<BookMarked size={14} />}
                />

              </div>

              {/* Footer */}
              <div className="site-settings-footer border-t border-white/[0.07] px-5 py-3 flex items-center justify-between">
                <p className="text-[11px] text-slate-500">Saved to your browser</p>
                <button
                  onClick={resetSettings}
                  className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition hover:bg-white/[0.06] text-slate-400"
                >
                  <RotateCcw size={11} />
                  Reset
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ThemeModeToggle initialMode={initialMode} />

      <MagneticIconLink
        href={accountHref}
        ariaLabel="Login or Account"
        title="Login / Account"
      >
        <UserRound size={20} strokeWidth={2.5} aria-hidden="true" />
      </MagneticIconLink>
    </div>
  );
}
