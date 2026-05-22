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
  // Must match SSR (cookie via initialMode). Do not read localStorage during render.
  const [mode, setMode] = useState<ThemeMode>(initialMode);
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
        <motion.span
          className="absolute inset-0 grid place-items-center"
          animate={{
            opacity: isDark ? 0 : 1,
            scale: isDark ? 0.45 : 1,
            rotate: isDark ? -90 : 0,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
        >
          <Sun size={20} strokeWidth={2.5} />
        </motion.span>

        <motion.span
          className="absolute inset-0 grid place-items-center"
          animate={{
            opacity: isDark ? 1 : 0,
            scale: isDark ? 1 : 0.45,
            rotate: isDark ? 0 : 90,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
        >
          <Moon size={20} strokeWidth={2.5} />
        </motion.span>
      </span>
    </MagneticIconButton>
  );
}
