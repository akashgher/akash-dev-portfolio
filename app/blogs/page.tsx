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
          <Eyebrow className="text-[#79d6a1]">Blog / planet earth theme</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Field notes in a calmer green-blue palette inspired by earth, oceans, and atmosphere.</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-100/80">This route uses its own configurable theme with more natural greens and ocean blues. It is designed to feel more reflective and editorial than the home page.</p>
        </div>

        <ArticleListClient 
          posts={posts} 
          siteConfig={siteConfig} 
          tone="earth" 
          accentColor="[#79d6a1]" 
          icon={siteConfig.icons.sections.enabled && siteConfig.icons.sections.blogCards ? (
            <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[#79d6a1]/25 bg-[#79d6a1]/10 text-[#79d6a1]">
              <BookOpen size={17} />
            </div>
          ) : undefined}
        />
      </section>
    </SiteShell>
  );
}
