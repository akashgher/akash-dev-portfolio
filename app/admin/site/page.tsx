import type { ReactNode } from "react";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { Card, Input, Textarea } from "@/components/ui";
import {
  defaultSiteConfig,
  getSiteConfig,
  writeSiteConfig,
  type AnimationLevel,
  type AppearanceMode,
  type CardStyle,
  type ContainerWidth,
  type NavStyle,
  type RouteThemeKey,
  type SiteThemeName,
  type IconStyle,
} from "@/lib/content";

const themeOptions: SiteThemeName[] = ["fiesta", "cosmos", "earth", "aurora", "studio", "market", "paper", "doodle"];
const iconOptions = ["Home", "LayoutGrid", "BookOpen", "PenLine", "Sparkles", "ShoppingBag", "Atom", "UserRound", "Gamepad2", "Boxes", "Code2", "Palette", "FlaskConical", "Rocket", "Telescope", "Orbit", "Store", "Settings"] as const;
const iconStyleOptions: IconStyle[] = ["line", "badge", "minimal"];

const routeLabels: { key: RouteThemeKey; label: string; helper: string }[] = [
  { key: "home", label: "Home", helper: "Landing page theme" },
  { key: "projects", label: "Projects", helper: "Case study index and details" },
  { key: "blogs", label: "Blogs", helper: "Planet/editorial writing theme" },
  { key: "writings", label: "Writings", helper: "Essay/note theme" },
  { key: "studio", label: "Studio", helper: "Agency B2B pages" },
  { key: "store", label: "Store", helper: "Marketplace pages" },
  { key: "labs", label: "Labs", helper: "Physics/cosmos experiments" },
  { key: "about", label: "About", helper: "Profile page" },
];

async function saveSiteConfig(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const routeThemes = { ...defaultSiteConfig.routeThemes };
  for (const route of routeLabels) {
    const value = String(formData.get(`theme_${route.key}`) || routeThemes[route.key]) as SiteThemeName;
    routeThemes[route.key] = themeOptions.includes(value) ? value : routeThemes[route.key];
  }

  const navbarIconItems = { ...defaultSiteConfig.icons.navbar.items };
  for (const route of routeLabels) {
    const iconValue = String(formData.get(`icon_${route.key}`) || navbarIconItems[route.key]);
    navbarIconItems[route.key] = iconOptions.includes(iconValue as typeof iconOptions[number]) ? iconValue : navbarIconItems[route.key];
  }

  const navbarIconStyle = String(formData.get("navbarIconStyle") || defaultSiteConfig.icons.navbar.style) as IconStyle;
  const sectionIconStyle = String(formData.get("sectionIconStyle") || defaultSiteConfig.icons.sections.style) as IconStyle;

  const currentConfig = await getSiteConfig();

  await writeSiteConfig({
    ...currentConfig,
    siteName: String(formData.get("siteName") || defaultSiteConfig.siteName),
    tagline: String(formData.get("tagline") || defaultSiteConfig.tagline),
    footerText: String(formData.get("footerText") || defaultSiteConfig.footerText),
    adminNote: String(formData.get("adminNote") || defaultSiteConfig.adminNote),
    appearance: String(formData.get("appearance") || "dark") as AppearanceMode,
    navStyle: String(formData.get("navStyle") || "pill") as NavStyle,
    containerWidth: String(formData.get("containerWidth") || "wide") as ContainerWidth,
    cardStyle: String(formData.get("cardStyle") || "glass") as CardStyle,
    animationLevel: String(formData.get("animationLevel") || "rich") as AnimationLevel,
    showAdminLink: formData.get("showAdminLink") === "on",
    showToc: formData.get("showToc") === "on",
    homeCaseStudyLimit: Number(formData.get("homeCaseStudyLimit") || 2),
    routeThemes,
    icons: {
      navbar: {
        enabled: formData.get("navbarIconsEnabled") === "on",
        style: iconStyleOptions.includes(navbarIconStyle) ? navbarIconStyle : defaultSiteConfig.icons.navbar.style,
        items: navbarIconItems,
      },
      sections: {
        enabled: formData.get("sectionIconsEnabled") === "on",
        style: iconStyleOptions.includes(sectionIconStyle) ? sectionIconStyle : defaultSiteConfig.icons.sections.style,
        homeCards: formData.get("homeCardIcons") === "on",
        projectCards: formData.get("projectCardIcons") === "on",
        casestudiesCards: formData.get("casestudiesCardIcons") === "on",
        blogCards: formData.get("blogCardIcons") === "on",
        storeCards: formData.get("storeCardIcons") === "on",
        labsCards: formData.get("labsCardIcons") === "on",
        studioCards: formData.get("studioCardIcons") === "on",
      },
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/site");
}

export default async function SiteAdministrationPage() {
  const config = await getSiteConfig();

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.035] p-8">
        <p className="text-xs font-bold uppercase tracking-[0.32em] text-electric">Site administration</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-white">Customize layout, route themes, and light/dark mode.</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-400">
          Settings are stored in <code>content/site-config.json</code>. This keeps the portfolio database-free while still giving you a central control panel for brand copy, navigation style, theme presets, card style, and appearance.
        </p>
      </div>

      <form action={saveSiteConfig} className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-white">Global identity</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">Update the visible site name, navbar tagline, footer text, and admin subtitle.</p>
            </div>
            <Field label="Site name">
              <Input name="siteName" defaultValue={config.siteName} />
            </Field>
            <Field label="Tagline">
              <Input name="tagline" defaultValue={config.tagline} />
            </Field>
            <Field label="Footer text">
              <Textarea name="footerText" defaultValue={config.footerText} className="min-h-24" />
            </Field>
            <Field label="Admin note">
              <Input name="adminNote" defaultValue={config.adminNote || ""} />
            </Field>
          </Card>

          <Card className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-white">Layout and display</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">Control the default appearance and layout language used by the public site shell.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Appearance">
                <Select name="appearance" defaultValue={config.appearance} options={["dark", "light"]} />
              </Field>
              <Field label="Navigation style">
                <Select name="navStyle" defaultValue={config.navStyle} options={["pill", "minimal", "boxed"]} />
              </Field>
              <Field label="Container width">
                <Select name="containerWidth" defaultValue={config.containerWidth} options={["standard", "wide", "ultra", "full"]} />
              </Field>
              <Field label="Card style">
                <Select name="cardStyle" defaultValue={config.cardStyle} options={["glass", "minimal", "solid"]} />
              </Field>
              <Field label="Animation level">
                <Select name="animationLevel" defaultValue={config.animationLevel} options={["calm", "rich", "wild"]} />
              </Field>
              <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200">
                <input name="showAdminLink" type="checkbox" defaultChecked={config.showAdminLink} className="h-4 w-4" />
                Show Admin link in navbar
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200">
                <input name="showToc" type="checkbox" defaultChecked={config.showToc} className="h-4 w-4" />
                Show Table of Contents on articles
              </label>
              <Field label="Home Case Study Limit">
                <Select name="homeCaseStudyLimit" defaultValue={String(config.homeCaseStudyLimit || 2)} options={["1", "2", "3", "4", "5", "6"]} />
              </Field>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <PreviewCard title="Dark mode" text="Deep glass, neon accents, strong contrast." tone="dark" />
              <PreviewCard title="Light mode" text="Clean soft glass, readable ink, airy panels." tone="light" />
            </div>
          </Card>
        </div>

        <Card className="space-y-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <div>
              <h2 className="text-2xl font-black text-white">Icon system</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                Enable or disable icons globally, choose a visual style, and customize which Lucide icon appears beside each navbar route. Section-card icon switches let you simplify cards when you want a cleaner minimal look.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200">
                <input name="navbarIconsEnabled" type="checkbox" defaultChecked={config.icons.navbar.enabled} className="h-4 w-4" />
                Navbar icons
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200">
                <input name="sectionIconsEnabled" type="checkbox" defaultChecked={config.icons.sections.enabled} className="h-4 w-4" />
                Section card icons
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Navbar icon style">
              <Select name="navbarIconStyle" defaultValue={config.icons.navbar.style} options={["line", "badge", "minimal"]} />
            </Field>
            <Field label="Section icon style">
              <Select name="sectionIconStyle" defaultValue={config.icons.sections.style} options={["line", "badge", "minimal"]} />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {routeLabels.map((route) => (
              <Field key={route.key} label={`${route.label} icon`}>
                <Select name={`icon_${route.key}`} defaultValue={config.icons.navbar.items[route.key]} options={[...iconOptions]} />
              </Field>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <CheckField name="homeCardIcons" label="Home cards" checked={config.icons.sections.homeCards} />
            <CheckField name="projectCardIcons" label="Project cards" checked={config.icons.sections.projectCards} />
            <CheckField name="casestudiesCardIcons" label="Case study cards" checked={config.icons.sections.casestudiesCards} />
            <CheckField name="blogCardIcons" label="Blog cards" checked={config.icons.sections.blogCards} />
            <CheckField name="storeCardIcons" label="Store cards" checked={config.icons.sections.storeCards} />
            <CheckField name="labsCardIcons" label="Labs cards" checked={config.icons.sections.labsCards} />
            <CheckField name="studioCardIcons" label="Studio cards" checked={config.icons.sections.studioCards} />
          </div>
        </Card>

        <Card>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-black text-white">Route theme matrix</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                Assign a separate visual identity to every major section. Example: keep Home as <code>fiesta</code>, Labs as <code>cosmos</code>, Blogs as <code>earth</code>, and Projects as <code>doodle</code>.
              </p>
            </div>
            <button className="rounded-full bg-electric px-6 py-3 text-sm font-black text-[#041219] transition hover:bg-white">
              Save site configuration
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {routeLabels.map((route) => (
              <div key={route.key} className="rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{route.helper}</p>
                <label className="mt-2 block text-lg font-black text-white" htmlFor={`theme_${route.key}`}>
                  {route.label}
                </label>
                <select
                  id={`theme_${route.key}`}
                  name={`theme_${route.key}`}
                  defaultValue={config.routeThemes[route.key]}
                  className="mt-4 w-full rounded-2xl border border-white/10 bg-[#05070d] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-electric/60"
                >
                  {themeOptions.map((theme) => (
                    <option key={theme} value={theme}>{theme}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </Card>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-[0.22em] text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function CheckField({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200">
      <input name={name} type="checkbox" defaultChecked={checked} className="h-4 w-4" />
      {label}
    </label>
  );
}

function Select({ name, defaultValue, options }: { name: string; defaultValue: string; options: string[] }) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      className="w-full rounded-2xl border border-white/10 bg-[#05070d] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-electric/60"
    >
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}

function PreviewCard({ title, text, tone }: { title: string; text: string; tone: "light" | "dark" }) {
  return (
    <div className={tone === "dark" ? "rounded-[1.5rem] border border-white/10 bg-[#090d1a] p-5" : "rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 text-slate-950"}>
      <p className={tone === "dark" ? "text-xs uppercase tracking-[0.22em] text-electric" : "text-xs uppercase tracking-[0.22em] text-blue-600"}>{tone} preview</p>
      <h3 className={tone === "dark" ? "mt-3 text-xl font-black text-white" : "mt-3 text-xl font-black text-slate-950"}>{title}</h3>
      <p className={tone === "dark" ? "mt-2 text-sm text-slate-400" : "mt-2 text-sm text-slate-600"}>{text}</p>
    </div>
  );
}
