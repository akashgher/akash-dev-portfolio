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
        <Eyebrow className="text-[#ffd08a]">Writings</Eyebrow>
        <h1 className="mt-4 max-w-4xl text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Short essays on feel, craft, atmosphere, and visual systems.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100/80">A quieter route theme for reflective notes and creative direction ideas.</p>

        <ArticleListClient 
          posts={writings} 
          siteConfig={siteConfig}
          tone="paper" 
          accentColor="[#ffd08a]" 
          icon={siteConfig.icons.sections.enabled && siteConfig.icons.sections.blogCards ? (
            <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[#ffd08a]/25 bg-[#ffd08a]/10 text-[#ffd08a]">
              <PenTool size={17} />
            </div>
          ) : undefined}
        />
      </section>
    </SiteShell>
  );
}
