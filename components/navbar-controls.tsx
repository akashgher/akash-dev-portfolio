"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Pin, UserRound, Settings, RotateCcw, BookMarked, Maximize2, Minimize2, X, LayoutGrid, Smartphone } from "lucide-react";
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
  const [topicBarTopMount, setTopicBarTopMount] = useState(true);
  const [mobileWidgetEnabled, setMobileWidgetEnabled] = useState(true);
  const [autoFullscreen, setAutoFullscreen] = useState(true);

  const { data: session } = useSession();
  const [accountHref, setAccountHref] = useState("/login");
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  // Auto-close settings popover/drawer on route (pathname) changes
  useEffect(() => {
    if (prevPathname.current !== pathname) {
      setMenuOpen(false);
      prevPathname.current = pathname;
    }
  }, [pathname]);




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

    const storedTBT = window.localStorage.getItem("sky-topic-bar-top-mount");
    const isTBT = storedTBT === null ? true : storedTBT === "true";
    setTopicBarTopMount(isTBT);
    document.documentElement.dataset.topicBarTopMount = String(isTBT);

    const storedMobile = window.localStorage.getItem("sky_mobile_widget");
    const isMobileWidget = storedMobile === null ? true : storedMobile !== "disabled";
    setMobileWidgetEnabled(isMobileWidget);
    document.documentElement.dataset.mobileWidget = isMobileWidget ? "enabled" : "disabled";

    const storedFS = window.localStorage.getItem("sky-auto-fullscreen");
    const isFS = storedFS === null ? true : storedFS === "true";
    setAutoFullscreen(isFS);
  }, []);

  // Listen for the first touch or click interaction to auto-open fullscreen in mobile portrait mode
  useEffect(() => {
    if (!autoFullscreen) return;

    const handleFirstInteraction = () => {
      const isMobilePortrait = window.innerWidth < 768 && window.matchMedia("(orientation: portrait)").matches;
      if (isMobilePortrait && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => {
          console.warn("Auto-fullscreen request failed:", err);
        });
      }
      cleanup();
    };

    const cleanup = () => {
      document.removeEventListener("touchstart", handleFirstInteraction);
      document.removeEventListener("click", handleFirstInteraction);
    };

    document.addEventListener("touchstart", handleFirstInteraction);
    document.addEventListener("click", handleFirstInteraction);

    return cleanup;
  }, [autoFullscreen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Ignore click-outside triggers on all touch viewports (mobiles & tablets) where there is no hover capability.
      // Touch-based viewports are robustly and safely closed exclusively via backdrop overlay taps or drag-down swipes!
      if (typeof window !== "undefined" && (window.innerWidth < 768 || window.matchMedia("(hover: none)").matches)) {
        return;
      }
      if (menuOpen && !(e.target as Element).closest("[data-settings-panel]")) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  // Lock body scroll on mobile when settings panel is open
  useEffect(() => {
    if (menuOpen && window.innerWidth < 768) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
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
    setTopicBarTopMount(true);
    setMobileWidgetEnabled(true);
    setAutoFullscreen(true);
    window.localStorage.setItem("sky-navbar-pinned", "true");
    window.localStorage.setItem("sky-full-width", "false");
    window.localStorage.setItem("sky-toc-enabled", "true");
    window.localStorage.setItem("sky-topic-bar-top-mount", "true");
    window.localStorage.setItem("sky_mobile_widget", "enabled");
    window.localStorage.setItem("sky-auto-fullscreen", "true");
    document.documentElement.dataset.navPinned = "true";
    document.documentElement.dataset.fullWidth = "false";
    document.documentElement.dataset.tocEnabled = "true";
    document.documentElement.dataset.topicBarTopMount = "true";
    document.documentElement.dataset.mobileWidget = "enabled";
  }

  return (
    <div className="nav-actions" aria-label="Site actions">
      <div className="relative" data-settings-panel>
        {/* Settings button is visible on BOTH desktop and mobile headers! */}
        {/* Settings button is visible on BOTH desktop and mobile headers with Touch-Safe Ghost click prevention! */}
        <MagneticIconButton
          onTouchEnd={(e) => {
            e.preventDefault();
            setMenuOpen((prev) => !prev);
          }}
          onClick={() => setMenuOpen((prev) => !prev)}
          className={cn(menuOpen ? "site-action-active" : "", "flex")}
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={20} strokeWidth={2.5} aria-hidden="true" />
        </MagneticIconButton>

        {/* 1. DESKTOP VIEW: Floating Aside Sidebar Settings Panel */}
        <div className="hidden md:block">
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, x: 35, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 35, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                className="site-settings-popover settings-theme-container fixed right-4 md:right-6 top-24 w-72 z-[100] flex flex-col rounded-[1.5rem] max-h-[calc(100vh-240px)] overflow-hidden"
              >
                {/* Header */}
                <div className="site-settings-header flex items-center justify-between border-b border-white/[0.07] px-5 py-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-xl border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
                      <Settings size={13} />
                    </span>
                    <p className="text-sm font-black text-white">Display Settings</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={resetSettings}
                      title="Reset settings to default"
                      aria-label="Reset settings"
                      className="grid h-6 w-6 place-items-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw size={13} />
                    </button>
                    <button
                      onClick={() => setMenuOpen(false)}
                      title="Close settings"
                      aria-label="Close settings"
                      className="grid h-6 w-6 place-items-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-white"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>

                {/* Settings body */}
                <div className="p-3 space-y-1 text-white overflow-y-auto scrollbar-none flex-1">
                  {/* ── Navigation ── */}
                  <SectionLabel>Navigation</SectionLabel>
                  <ToggleRow
                    label="Pin Navbar"
                    description="Keep navbar always visible while scrolling"
                    enabled={pinned}
                    onToggle={() => toggle("sky-navbar-pinned", pinned, setPinned, "navPinned")}
                    icon={<Pin size={14} />}
                  />

                  {/* ── Layout ── */}
                  <SectionLabel>Layout</SectionLabel>
                  <ToggleRow
                    label="Full Width"
                    description="Expand content to fill the full viewport"
                    enabled={fullWidth}
                    onToggle={() => toggle("sky-full-width", fullWidth, setFullWidth, "fullWidth")}
                    icon={fullWidth ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  />
                  <ToggleRow
                    label="Auto Fullscreen"
                    description="Auto-enter fullscreen in mobile portrait"
                    enabled={autoFullscreen}
                    onToggle={() => {
                      const next = !autoFullscreen;
                      setAutoFullscreen(next);
                      window.localStorage.setItem("sky-auto-fullscreen", String(next));
                      if (next) {
                        const isMobilePortrait = window.innerWidth < 768 && window.matchMedia("(orientation: portrait)").matches;
                        if (isMobilePortrait && !document.fullscreenElement) {
                          document.documentElement.requestFullscreen().catch(() => {});
                        }
                      } else {
                        if (document.fullscreenElement) {
                          document.exitFullscreen().catch(() => {});
                        }
                      }
                    }}
                    icon={autoFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  />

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
                    label="Top Mount Topics"
                    description="Mount category bar directly below header"
                    enabled={topicBarTopMount}
                    onToggle={() => toggle("sky-topic-bar-top-mount", topicBarTopMount, setTopicBarTopMount, "topicBarTopMount")}
                    icon={<LayoutGrid size={14} />}
                  />
                  <ToggleRow
                    label="Table of Contents"
                    description="Show floating TOC on articles & case studies"
                    enabled={tocEnabled}
                    onToggle={() => toggle("sky-toc-enabled", tocEnabled, setTocEnabled, "tocEnabled")}
                    icon={<BookMarked size={14} />}
                  />

                  {/* ── Widgets ── */}
                  <SectionLabel>Widgets</SectionLabel>
                  <ToggleRow
                    label="Saturn Widget"
                    description="Enable or disable the interactive 3D chatbot globally"
                    enabled={mobileWidgetEnabled}
                    onToggle={() => {
                      const next = !mobileWidgetEnabled;
                      setMobileWidgetEnabled(next);
                      window.localStorage.setItem("sky_mobile_widget", next ? "enabled" : "disabled");
                      document.documentElement.dataset.mobileWidget = next ? "enabled" : "disabled";
                    }}
                    icon={<Smartphone size={14} />}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 2. MOBILE PORTRAIT VIEW: Spring-Animated Centered Modal Dialog */}
        <div className="md:hidden">
          <AnimatePresence>
            {menuOpen && (
              <div className="fixed inset-0 z-[9999] flex justify-center p-4">
                {/* Fullscreen Backdrop Overlay with Touch-Lock Scroll Protection */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMenuOpen(false)}
                  onTouchMove={(e) => e.preventDefault()}
                  className="absolute inset-0 bg-black/60 backdrop-blur-xs touch-none"
                />

                {/* Dead-Center Modal Preferences Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="settings-theme-container relative mt-[60px] mb-auto w-full max-h-[calc(100dvh-5.5rem)] bg-slate-950/95 border border-white/10 rounded-[2.25rem] p-5 shadow-2xl backdrop-blur-2xl z-[10000] flex flex-col select-none overflow-hidden"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5 mb-4 shrink-0">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-xl border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
                        <Settings size={15} />
                      </span>
                      <p className="text-base font-black text-white">Display Preferences</p>
                    </div>
                    <button
                      onClick={() => setMenuOpen(false)}
                      className="grid h-8 w-8 place-items-center rounded-full text-slate-400 bg-white/5 transition active:scale-95"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {/* Scrollable preference list */}
                  <div className="space-y-3.5 overflow-y-auto pr-0.5 pb-2 flex-1 text-white">
                    {/* Navigation Category */}
                    <div>
                      <SectionLabel>Navigation</SectionLabel>
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-1 mt-1.5">
                        <ToggleRow
                          label="Pin Navbar"
                          description="Keep navbar always visible while scrolling"
                          enabled={pinned}
                          onToggle={() => toggle("sky-navbar-pinned", pinned, setPinned, "navPinned")}
                          icon={<Pin size={14} />}
                        />
                      </div>
                    </div>

                    {/* Layout Category */}
                    <div>
                      <SectionLabel>Layout</SectionLabel>
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-1 mt-1.5">
                        <ToggleRow
                          label="Auto Fullscreen"
                          description="Auto-enter fullscreen in mobile portrait"
                          enabled={autoFullscreen}
                          onToggle={() => {
                            const next = !autoFullscreen;
                            setAutoFullscreen(next);
                            window.localStorage.setItem("sky-auto-fullscreen", String(next));
                            if (next) {
                              const isMobilePortrait = window.innerWidth < 768 && window.matchMedia("(orientation: portrait)").matches;
                              if (isMobilePortrait && !document.fullscreenElement) {
                                document.documentElement.requestFullscreen().catch(() => {});
                              }
                            } else {
                              if (document.fullscreenElement) {
                                document.exitFullscreen().catch(() => {});
                              }
                            }
                          }}
                          icon={autoFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        />
                      </div>
                    </div>

                    {/* Reading Layout Category */}
                    <div>
                      <SectionLabel>Reading Layout</SectionLabel>
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-1 mt-1.5 space-y-1">
                        <ToggleRow
                          label="Category Bar"
                          description="Show topic filters on list views"
                          enabled={categoryBarEnabled}
                          onToggle={() => toggle("sky-category-bar-enabled", categoryBarEnabled, setCategoryBarEnabled, "categoryBar")}
                          icon={<LayoutGrid size={14} />}
                        />
                        <ToggleRow
                          label="Top Mount Topics"
                          description="Mount category bar directly below header"
                          enabled={topicBarTopMount}
                          onToggle={() => toggle("sky-topic-bar-top-mount", topicBarTopMount, setTopicBarTopMount, "topicBarTopMount")}
                          icon={<LayoutGrid size={14} />}
                        />
                        <ToggleRow
                          label="Table of Contents"
                          description="Show floating TOC on case studies"
                          enabled={tocEnabled}
                          onToggle={() => toggle("sky-toc-enabled", tocEnabled, setTocEnabled, "tocEnabled")}
                          icon={<BookMarked size={14} />}
                        />
                      </div>
                    </div>

                    {/* Interactive Widgets Category */}
                    <div>
                      <SectionLabel>Interactive Widgets</SectionLabel>
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-1 mt-1.5">
                        <ToggleRow
                          label="Saturn Widget"
                          description="Enable or disable the interactive 3D chatbot globally"
                          enabled={mobileWidgetEnabled}
                          onToggle={() => {
                            const next = !mobileWidgetEnabled;
                            setMobileWidgetEnabled(next);
                            window.localStorage.setItem("sky_mobile_widget", next ? "enabled" : "disabled");
                            document.documentElement.dataset.mobileWidget = next ? "enabled" : "disabled";
                          }}
                          icon={<Smartphone size={14} />}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Reset defaults button in footer */}
                  <div className="border-t border-white/[0.06] pt-3.5 mt-auto flex items-center justify-between shrink-0">
                    <p className="text-[11px] text-slate-500">Saved to local browser</p>
                    <button
                      onClick={resetSettings}
                      className="flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-bold transition active:scale-95 text-slate-300"
                    >
                      <RotateCcw size={13} />
                      Reset Defaults
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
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
