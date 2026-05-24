import { PenTool } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Eyebrow } from "@/components/ui";
import { getAllMdx, getSiteConfig } from "@/lib/content";
import { ArticleListClient } from "@/components/blog-list-client";

export default async function WritingsIndexPage() {
  const [writings, siteConfig] = await Promise.all([getAllMdx("writings"), getSiteConfig()]);

  return (
    <SiteShell routeKey="writings">
      <section className="site-container px-6 py-20 md:py-24">
        <Eyebrow className="text-[color:var(--shell-accent)]">Writings</Eyebrow>
        <h1 className="mt-4 max-w-4xl text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Short essays on feel, craft, atmosphere, and visual systems.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100/80">Reflections, creative direction notes, and deep dives into the craft of building.</p>

        <ArticleListClient 
          posts={writings} 
          siteConfig={siteConfig}
          tone="custom" 
          route="writings"
          accentColor="[color:var(--shell-accent)]" 
          icon={siteConfig.icons.sections.enabled && siteConfig.icons.sections.blogCards ? (
            <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
              <PenTool size={17} />
            </div>
          ) : undefined}
        />
      </section>
    </SiteShell>
  );
}
