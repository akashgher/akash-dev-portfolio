"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { MagneticIconButton } from "@/components/magnetic-icon";
import { cn } from "@/lib/utils";

export function ThemeModeToggle({
  initialMode,
  className = "",
}: {
  initialMode: "light" | "dark";
  className?: string;
}) {
  const [mode, setMode] = useState<"light" | "dark">(initialMode);

  useEffect(() => {
    const stored = window.localStorage.getItem("sky-mode") as "light" | "dark" | null;
    const next = stored || initialMode;
    setMode(next);
    document.documentElement.dataset.mode = next;
  }, [initialMode]);

  function toggle() {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    window.localStorage.setItem("sky-mode", next);
    document.documentElement.dataset.mode = next;
  }

  const isDark = mode === "dark";

  return (
    <MagneticIconButton
      onClick={toggle}
      className={cn("theme-morph-toggle", className)}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="relative grid h-5 w-5 place-items-center overflow-visible" aria-hidden="true">
        <motion.span
          className="absolute inset-0 grid place-items-center"
          animate={{
            opacity: isDark ? 0 : 1,
            scale: isDark ? 0.45 : 1,
            rotate: isDark ? -90 : 0,
            filter: isDark ? "blur(4px)" : "blur(0px)",
          }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
        >
          <Sun size={19} strokeWidth={2.2} />
        </motion.span>

        <motion.span
          className="absolute inset-0 grid place-items-center"
          animate={{
            opacity: isDark ? 1 : 0,
            scale: isDark ? 1 : 0.45,
            rotate: isDark ? 0 : 90,
            filter: isDark ? "blur(0px)" : "blur(4px)",
          }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
        >
          <Moon size={18} strokeWidth={2.25} />
        </motion.span>
      </span>
    </MagneticIconButton>
  );
}
