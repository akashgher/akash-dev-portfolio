import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getSiteConfig } from "@/lib/content";
import { ArticleListClient } from "@/components/blog-list-client";

export default async function BlogsIndexPage() {
  const [posts, siteConfig] = await Promise.all([getAllMdx("blogs"), getSiteConfig()]);
  const [featured, ...rest] = posts;

  return (
    <SiteShell routeKey="blogs">
      <section className="site-container px-6 py-20 md:py-24">
        <div className="max-w-4xl mb-12">
          <Eyebrow className="text-[color:var(--shell-accent)]">Field Notes</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Field notes in a calmer palette inspired by engineering and design.</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-100/80">This route uses its own configurable theme. It is designed to feel more reflective and editorial than the home page.</p>
        </div>

        <ArticleListClient 
          posts={posts} 
          siteConfig={siteConfig} 
          tone="custom" 
          route="blogs"
          accentColor="[color:var(--shell-accent)]" 
          icon={siteConfig.icons.sections.enabled && siteConfig.icons.sections.blogCards ? (
            <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
              <BookOpen size={17} />
            </div>
          ) : undefined}
        />
      </section>
    </SiteShell>
  );
}
