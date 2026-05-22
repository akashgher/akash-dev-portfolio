import Link from "next/link";
import type { ReactNode } from "react";
import { NavLink } from "@/components/ui";
import type { SiteTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { getAllMdx, getAllProducts, getSiteConfig, getProjectCards, getGlobalSearchItems, type RouteThemeKey } from "@/lib/content";
import { ConfigurableIcon } from "@/components/configurable-icon";
import { NavbarControls } from "@/components/navbar-controls";
import { SiteSearch } from "@/components/site-search";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { SmoothScroll } from "@/components/smooth-scroll";
import { getServerThemeMode } from "@/lib/theme-preference";

import type { SearchItem } from "@/lib/types";

function navIconClass(style: string) {
  if (style === "minimal") return "nav-icon nav-icon-muted";
  return "nav-icon";
}

const maxWidthByConfig = {
  standard: "max-w-6xl",
  wide: "max-w-7xl",
  ultra: "max-w-[92rem]",
  full: "max-w-none",
} as const;

export async function SiteShell({
  children,
  theme,
  routeKey = "home",
  mainClassName,
  hideFooter = false,
  footerVariant = "default",
}: {
  children: ReactNode;
  theme?: SiteTheme;
  routeKey?: RouteThemeKey;
  mainClassName?: string;
  hideFooter?: boolean;
  footerVariant?: "default" | "compact";
}) {
  const config = await getSiteConfig();
  const appearanceMode = await getServerThemeMode(
    config.appearance === "light" ? "light" : "dark"
  );
  const resolvedTheme = theme || config.routeThemes[routeKey] || "fiesta";
  const navClass =
    config.navStyle === "minimal"
      ? "nav-cluster nav-cluster-minimal"
      : config.navStyle === "boxed"
        ? "nav-cluster nav-cluster-boxed"
        : "nav-cluster nav-cluster-pill";

  return (
    <div
      className={cn(
        "site-bg min-h-screen",
        `theme-${resolvedTheme}`,
        `cards-${config.cardStyle}`,
        `motion-${config.animationLevel}`,
        `width-${config.containerWidth}`
      )}
      data-theme={resolvedTheme}
    >
      <SmoothScroll />
      <header className={cn(
        "site-header sticky top-0 z-50 w-full transition-colors duration-300",
        "rounded-b-[1.5rem] border-b border-white/10 bg-[color:var(--shell-header)]",
        "px-4 py-2.5 backdrop-blur-2xl shadow-soft",
        "flex justify-center"
      )}>
        <nav className={cn("site-nav w-full", maxWidthByConfig[config.containerWidth])}>
          <Link href="/" className="site-logo group">
            <span className="grid h-10 w-10 place-items-center rounded-2xl border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-sm font-black text-[color:var(--shell-accent)] shadow-glow transition group-hover:bg-[color:var(--shell-accent)] group-hover:text-[color:var(--shell-accent-contrast)]">
              SK
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-sm font-black tracking-tight text-white">{config.siteName}</span>
              <span className="block max-w-[15rem] truncate text-xs text-slate-300/80">{config.tagline}</span>
            </span>
          </Link>

          <div className="site-nav-center">
            <div className="site-nav-center-inner">
              <div className={navClass}>
                {config.navigation.map((item) => (
                  <NavLink
                    key={item.key}
                    href={item.href}
                    icon={
                      config.icons.navbar.enabled ? (
                        <span className={navIconClass(config.icons.navbar.style)} aria-hidden="true">
                          <ConfigurableIcon
                            name={config.icons.navbar.items[item.key as RouteThemeKey]}
                            size={config.icons.navbar.style === "badge" ? 13 : 15}
                            className="text-current"
                          />
                        </span>
                      ) : null
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <div className="md:hidden w-full">
                <SiteSearch />
              </div>
            </div>
          </div>

          <div className="site-nav-right">
            <div className="hidden md:block">
              <SiteSearch />
            </div>
            <NavbarControls initialMode={appearanceMode} showAdminLink={config.showAdminLink} />
          </div>
        </nav>
      </header>

      <main className={cn("min-h-screen", mainClassName)}>

      {children}

      {!hideFooter && footerVariant === "compact" ? (
        <footer
          className={cn(
            "site-footer-compact relative mx-auto w-full px-4 sm:px-6 pt-8 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:pb-12 snap-start",
            maxWidthByConfig[config.containerWidth]
          )}
        >
          <div className="gradient-line mb-6" />
          <div className="text-center space-y-2 max-w-md mx-auto">
            <p className="text-sm text-slate-300/90 leading-snug">
              <span className="font-semibold text-white">{config.siteName}</span>
              <span className="text-slate-500 mx-1.5" aria-hidden>
                ·
              </span>
              <span>{config.footerText}</span>
            </p>
            <p className="site-footer-compact-copy text-[11px] text-slate-500">
              © {new Date().getFullYear()} {config.siteName}
            </p>
          </div>
        </footer>
      ) : !hideFooter ? (
        <footer className={cn("relative mx-auto px-6 pb-20 pt-16 snap-start", maxWidthByConfig[config.containerWidth])}>
          <div className="gradient-line" />
          <div className="flex flex-col items-center md:items-stretch justify-between gap-8 py-10 text-sm text-slate-300/80 md:flex-row md:items-center">
            <div className="space-y-1 md:space-y-2 text-center md:text-left">
              <p className="font-bold text-white text-[10px] md:text-sm uppercase md:normal-case tracking-[0.2em] md:tracking-normal opacity-60 md:opacity-100">
                {config.siteName}
              </p>
              <p className="text-[10px] md:text-sm opacity-40 md:opacity-100">
                {config.footerText}
              </p>
            </div>
            <div className="flex flex-col items-center md:items-end gap-6">
              <div className="hidden md:flex flex-wrap gap-6 font-medium">
                {config.footerLinks.map((link) => (
                  <Link key={link.label} href={link.href} className="hover:text-[color:var(--shell-accent)] transition-colors">
                    {link.label}
                  </Link>
                ))}
              </div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 text-center md:text-right">
                © {new Date().getFullYear()} {config.siteName}. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      ) : null}
    </main>
    <MobileBottomNav />
    </div>
  );
}
