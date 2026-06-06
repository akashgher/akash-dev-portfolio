"use client";

import { useServerInsertedHTML } from "next/navigation";
import { THEME_MODE_STORAGE_KEY } from "@/lib/theme-preference";

/**
 * Runs before React hydration so light mode does not flash dark on refresh.
 * Safely injects the theme initialization script into the server-rendered HTML <head>
 * using Next.js's useServerInsertedHTML, returning null on the client to prevent
 * React 19 script-rendering console warnings.
 */
export function ThemeInitScript() {
  useServerInsertedHTML(() => {
    const script = `
(function () {
  try {
    var root = document.documentElement;
    var mode = localStorage.getItem("${THEME_MODE_STORAGE_KEY}");
    
    // If localStorage has a valid theme, use it (user's preference takes priority)
    if (mode === "light" || mode === "dark") {
      root.setAttribute("data-mode", mode);
      root.style.colorScheme = mode;
      return;
    }
    
    // Fallback to server-provided mode
    var fromServer = root.getAttribute("data-mode");
    if (fromServer === "light" || fromServer === "dark") {
      root.style.colorScheme = fromServer;
      return;
    }
    
    // Final fallback to dark mode
    root.setAttribute("data-mode", "dark");
    root.style.colorScheme = "dark";
  } catch (e) {}
})();
    `.trim();

    return (
      <script
        id="sky-theme-init"
        dangerouslySetInnerHTML={{ __html: script }}
      />
    );
  });

  return null;
}
