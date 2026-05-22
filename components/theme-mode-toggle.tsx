import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { MagneticIconButton } from "@/components/magnetic-icon";
import { cn } from "@/lib/utils";
import {
  persistThemeMode,
  readThemeModeFromStorage,
  isThemeMode,
  type ThemeMode,
} from "@/lib/theme-preference";

export function ThemeModeToggle({
  initialMode,
  className = "",
}: {
  initialMode: ThemeMode;
  className?: string;
}) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    if (typeof window !== "undefined") {
      const domMode = document.documentElement.dataset.mode;
      if (domMode === "light" || domMode === "dark") return domMode;
      const stored = window.localStorage.getItem("sky-mode");
      if (stored === "light" || stored === "dark") return stored as ThemeMode;
    }
    return initialMode;
  });
  const [mounted, setMounted] = useState(false);

  // After hydration, align with localStorage or <html data-mode> from ThemeInitScript
  useEffect(() => {
    setMounted(true);
    
    // Check localStorage first (user's explicit preference)
    const storedMode = readThemeModeFromStorage();
    if (storedMode) {
      setMode(storedMode);
      persistThemeMode(storedMode);
      return;
    }
    
    // Check DOM data-mode attribute
    const domMode = document.documentElement.dataset.mode;
    if (isThemeMode(domMode) && domMode !== initialMode) {
      setMode(domMode);
      persistThemeMode(domMode);
      return;
    }
    
    // Use initialMode from server
    persistThemeMode(initialMode);
  }, [initialMode]);

  function toggle() {
    const next: ThemeMode = mode === "dark" ? "light" : "dark";
    setMode(next);
    persistThemeMode(next);
  }

  const isDark = mode === "dark";

  return (
    <MagneticIconButton
      onClick={toggle}
      className={cn("theme-morph-toggle", className)}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      suppressHydrationWarning
    >
      <span className="relative grid h-5 w-5 place-items-center overflow-visible" aria-hidden="true">
        <span className="theme-icon-sun absolute inset-0 grid place-items-center">
          <Sun size={20} strokeWidth={2.5} />
        </span>
        <span className="theme-icon-moon absolute inset-0 grid place-items-center">
          <Moon size={20} strokeWidth={2.5} />
        </span>
      </span>
    </MagneticIconButton>
  );
}
