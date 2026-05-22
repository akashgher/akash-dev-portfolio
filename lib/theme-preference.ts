export const THEME_MODE_STORAGE_KEY = "sky-mode";
export const THEME_MODE_COOKIE = "sky-mode";

export type ThemeMode = "light" | "dark";

export function isThemeMode(value: string | null | undefined): value is ThemeMode {
  return value === "light" || value === "dark";
}

/** Persist preference for SSR (cookie) and client restore (localStorage). */
export function persistThemeMode(mode: ThemeMode) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
  document.documentElement.dataset.mode = mode;
  document.documentElement.style.colorScheme = mode;
  
  // Build cookie string with proper flags
  const isSecure = typeof window !== "undefined" && window.location.protocol === "https:";
  const securFlag = isSecure ? ";Secure" : "";
  const cookieString = `${THEME_MODE_COOKIE}=${mode};path=/;max-age=31536000;SameSite=Lax${securFlag}`;
  document.cookie = cookieString;
}

export function readThemeModeFromStorage(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);
    return isThemeMode(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Resolve theme for SSR so client components match the pre-hydration <html data-mode>. */
export async function getServerThemeMode(
  fallback: ThemeMode = "dark"
): Promise<ThemeMode> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const value = cookieStore.get(THEME_MODE_COOKIE)?.value;
  return isThemeMode(value) ? value : fallback;
}
