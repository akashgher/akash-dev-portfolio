import Link from "next/link";
import type { ReactNode } from "react";
import { NavLink } from "@/components/ui";
import type { SiteTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { getAllMdx, getAllProducts, getSiteConfig, getProjectCards, type RouteThemeKey } from "@/lib/content";
import { ConfigurableIcon } from "@/components/configurable-icon";
import { NavbarControls } from "@/components/navbar-controls";
import { SiteSearch, type SearchItem } from "@/components/site-search";

const navItems: { key: RouteThemeKey; href: string; label: string }[] = [
  { key: "home", href: "/", label: "Home" },
  { key: "casestudies", href: "/casestudies", label: "Case Studies" },
  { key: "projects", href: "/projects", label: "Projects" },
  { key: "blogs", href: "/blogs", label: "Blog" },
  { key: "writings", href: "/writings", label: "Writing" },
  { key: "studio", href: "/studio", label: "Studio" },
  { key: "store", href: "/store", label: "Store" },
  { key: "labs", href: "/labs", label: "Labs" },
  { key: "about", href: "/about", label: "About" },
];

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

async function getSearchItems(): Promise<SearchItem[]> {
  const [casestudies, projects, blogs, writings, products] = await Promise.all([
    getAllMdx("casestudies"),
    getProjectCards(),
    getAllMdx("blogs"),
    getAllMdx("writings"),
    getAllProducts(),
  ]);

  const allItems: SearchItem[] = [
    ...casestudies.map((item) => ({
      title: item.frontmatter.title,
      href: `/casestudies/${item.slug}`,
      type: "project" as const,
      summary: item.frontmatter.summary || item.frontmatter.excerpt,
      tags: [...(item.frontmatter.tags || []), ...(item.frontmatter.techStack || [])],
    })),
    ...projects.map((item) => ({
      title: item.title,
      href: `/projects`,
      type: "project" as const,
      summary: item.feature,
      tags: [],
    })),
    ...blogs.map((item) => ({
      title: item.frontmatter.title,
      href: `/blogs/${item.slug}`,
      type: "blog" as const,
      summary: item.frontmatter.excerpt || item.frontmatter.summary,
      tags: item.frontmatter.tags || [],
    })),
    ...writings.map((item) => ({
      title: item.frontmatter.title,
      href: `/writings/${item.slug}`,
      type: "writing" as const,
      summary: item.frontmatter.excerpt || item.frontmatter.summary,
      tags: item.frontmatter.tags || [],
    })),
    ...products.map((item) => ({
      title: item.title,
      href: `/store/product/${item.slug}`,
      type: "asset" as const,
      summary: item.shortDesc || item.headline,
      tags: [...(item.category || []), ...(item.compatibleWith || []), ...(item.features || [])],
    })),
  ];

  // Extract unique tags and add them as "Topic" search items
  const uniqueTags = new Set<string>();
  allItems.forEach(item => {
    item.tags?.forEach(tag => uniqueTags.add(tag));
  });

  const tagItems: SearchItem[] = Array.from(uniqueTags).map(tag => ({
    title: tag,
    href: `/tags/${encodeURIComponent(tag)}`,
    type: "tag" as const,
    summary: "Browse all content with this topic",
    tags: [tag]
  }));

  return [...allItems, ...tagItems];
}

export async function SiteShell({
  children,
  theme,
  routeKey = "home",
}: {
  children: ReactNode;
  theme?: SiteTheme;
  routeKey?: RouteThemeKey;
}) {
  const [config, searchItems] = await Promise.all([getSiteConfig(), getSearchItems()]);
  const resolvedTheme = theme || config.routeThemes[routeKey] || "fiesta";
  const navClass =
    config.navStyle === "minimal"
      ? "nav-cluster nav-cluster-minimal"
      : config.navStyle === "boxed"
        ? "nav-cluster nav-cluster-boxed"
        : "nav-cluster nav-cluster-pill";

  return (
    <main
      className={cn(
        "site-bg min-h-screen",
        `theme-${resolvedTheme}`,
        `mode-${config.appearance}`,
        `cards-${config.cardStyle}`,
        `motion-${config.animationLevel}`,
        `width-${config.containerWidth}`
      )}
      data-theme={resolvedTheme}
      data-mode={config.appearance}
    >
      <header className="site-header border-b border-white/10 bg-[color:var(--shell-header)] px-4 py-2.5 backdrop-blur-2xl">
        <nav className={cn("site-nav mx-auto", maxWidthByConfig[config.containerWidth])}>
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
                {navItems.map((item) => (
                  <NavLink
                    key={item.key}
                    href={item.href}
                    icon={
                      config.icons.navbar.enabled ? (
                        <span className={navIconClass(config.icons.navbar.style)} aria-hidden="true">
                          <ConfigurableIcon
                            name={config.icons.navbar.items[item.key]}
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
              <SiteSearch items={searchItems} />
            </div>
          </div>

          <div className="site-nav-right">
            <NavbarControls initialMode={config.appearance} showAdminLink={config.showAdminLink} />
          </div>
        </nav>
      </header>

      {children}

      <footer className={cn("relative mx-auto px-6 pb-10 pt-16", maxWidthByConfig[config.containerWidth])}>
        <div className="gradient-line" />
        <div className="flex flex-col justify-between gap-6 py-8 text-sm text-slate-300/80 md:flex-row md:items-center">
          <p>{config.footerText}</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/casestudies" className="hover:text-[color:var(--shell-accent)]">Case Studies</Link>
            <Link href="/projects" className="hover:text-[color:var(--shell-accent)]">Projects</Link>
            <Link href="/studio" className="hover:text-[color:var(--shell-accent)]">Studio</Link>
            <Link href="/store" className="hover:text-[color:var(--shell-accent)]">Store</Link>
            <Link href="/login" className="hover:text-[color:var(--shell-accent)]">Login</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
