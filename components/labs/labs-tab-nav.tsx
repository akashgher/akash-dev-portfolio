"use client";

import { useState, useEffect, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppWindow, GraduationCap, BookOpen, Telescope } from "lucide-react";

export type LabTabKey = "experiments" | "webapps" | "courses" | "resources";

const tabs: {
  key: LabTabKey;
  label: string;
  shortLabel: string;
  icon: typeof Telescope;
  accent: string;
  glow: string;
}[] = [
  {
    key: "experiments",
    label: "Web Experiments",
    shortLabel: "Experiments",
    icon: Telescope,
    accent: "#bca8ff",
    glow: "rgba(188,168,255,0.4)",
  },
  {
    key: "webapps",
    label: "Web Apps",
    shortLabel: "Apps",
    icon: AppWindow,
    accent: "#79e5c3",
    glow: "rgba(121,229,195,0.4)",
  },
  {
    key: "courses",
    label: "Courses & Learning",
    shortLabel: "Courses",
    icon: GraduationCap,
    accent: "#e879f9",
    glow: "rgba(232,121,249,0.4)",
  },
  {
    key: "resources",
    label: "Resources",
    shortLabel: "Resources",
    icon: BookOpen,
    accent: "#7fd4ff",
    glow: "rgba(127,212,255,0.4)",
  },
];

const contentVariants = {
  enter: { opacity: 0, y: 20, filter: "blur(6px)" },
  center: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.45, ease: [0.32, 0.72, 0, 1] as const },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(4px)",
    transition: { duration: 0.25, ease: [0.32, 0.72, 0, 1] as const },
  },
};

export function LabsTabNav({
  sections,
}: {
  sections: Record<LabTabKey, ReactNode>;
}) {
  const [active, setActive] = useState<LabTabKey>("experiments");
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const measure = () => {
      const header = document.querySelector(".site-header");
      if (header) setHeaderHeight(header.getBoundingClientRect().height);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const activeTab = tabs.find((t) => t.key === active) || tabs[0];

  return (
    <div>
      {/* ── Floating borderless tab nav ── */}
      <div
        className="sticky z-40 flex justify-center px-4 py-4"
        style={{ top: headerHeight }}
      >
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-20 w-80 rounded-full opacity-30 blur-3xl transition-all duration-700"
          style={{ background: activeTab.glow }}
        />

        {/* Desktop tabs */}
        <nav className="relative hidden items-center gap-2 md:flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActive(tab.key)}
                className="group relative flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all duration-200"
                style={{
                  color: isActive ? "#fff" : "rgba(148,163,184,0.8)",
                }}
              >
                {/* Active background */}
                {isActive && (
                  <motion.div
                    layoutId="labs-nav-active"
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `rgba(255,255,255,0.06)`,
                      boxShadow: `0 0 24px ${tab.accent}12, 0 1px 2px rgba(0,0,0,0.2)`,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                  />
                )}

                {/* Hover state for inactive */}
                {!isActive && (
                  <div className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{ background: "rgba(255,255,255,0.03)" }}
                  />
                )}

                <Icon
                  size={15}
                  className="relative z-10 transition-all duration-300"
                  style={{
                    color: isActive ? tab.accent : "currentColor",
                    filter: isActive ? `drop-shadow(0 0 6px ${tab.accent}60)` : "none",
                  }}
                />
                <span className="relative z-10 tracking-wide">{tab.label}</span>

                {/* Glowing underline dot */}
                {isActive && (
                  <motion.span
                    layoutId="labs-nav-dot"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-[3px] w-6 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${tab.accent}, transparent)`,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile tabs */}
        <nav className="relative flex items-center gap-0.5 overflow-x-auto scrollbar-none md:hidden">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActive(tab.key)}
                className="group relative flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200"
                style={{
                  color: isActive ? "#fff" : "rgba(148,163,184,0.8)",
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="labs-nav-active-m"
                    className="absolute inset-0 rounded-full"
                    style={{ background: "rgba(255,255,255,0.06)" }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                  />
                )}
                <Icon
                  size={13}
                  className="relative z-10"
                  style={{
                    color: isActive ? tab.accent : "currentColor",
                    filter: isActive ? `drop-shadow(0 0 4px ${tab.accent}60)` : "none",
                  }}
                />
                <span className="relative z-10">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ── Tab content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          variants={contentVariants}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {sections[active]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
