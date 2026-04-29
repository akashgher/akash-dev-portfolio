import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getSiteConfig } from "@/lib/content";

export default async function BlogsIndexPage() {
  const [posts, siteConfig] = await Promise.all([getAllMdx("blogs"), getSiteConfig()]);
  const [featured, ...rest] = posts;

  return (
    <SiteShell routeKey="blogs">
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="max-w-4xl">
          <Eyebrow className="text-[#79d6a1]">Blog / planet earth theme</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Field notes in a calmer green-blue palette inspired by earth, oceans, and atmosphere.</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-100/80">This route uses its own configurable theme with more natural greens and ocean blues. It is designed to feel more reflective and editorial than the home page.</p>
        </div>

        {featured ? (
          <Link href={`/blogs/${featured.slug}`} className="mt-12 block">
            <Card className="group overflow-hidden p-0">
              <div className="grid gap-0 lg:grid-cols-[1.1fr_.9fr]">
                <DemoImage src={featured.frontmatter.coverImage} alt={featured.frontmatter.title} tone="earth" className="min-h-[420px] border-b border-white/10 lg:border-b-0 lg:border-r" label="Featured article" />
                <div className="p-8">
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-[#79d6a1]/10 text-[#baf6cf]">{featured.frontmatter.publishedAt}</Badge>
                    {(featured.frontmatter.tags || []).slice(0, 3).map((tag) => <Badge key={tag}>{tag}</Badge>)}
                  </div>
                  <h2 className="mt-6 text-4xl font-black tracking-tight text-white group-hover:text-[#79d6a1]">{featured.frontmatter.title}</h2>
                  <p className="mt-4 text-pretty text-lg leading-8 text-slate-100/80">{featured.frontmatter.excerpt}</p>
                  <p className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#79d6a1]">Read article <ArrowUpRight size={16} /></p>
                </div>
              </div>
            </Card>
          </Link>
        ) : null}

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rest.map((post) => (
            <Link href={`/blogs/${post.slug}`} key={post.slug}>
              <Card className="group h-full overflow-hidden p-0">
                <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone="earth" className="aspect-[4/3] border-b border-white/10" />
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <Badge>{post.frontmatter.publishedAt}</Badge>
                    {siteConfig.icons.sections.enabled && siteConfig.icons.sections.blogCards ? (
                      <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[#79d6a1]/25 bg-[#79d6a1]/10 text-[#79d6a1]">
                        <BookOpen size={17} />
                      </div>
                    ) : (
                      <ArrowUpRight className="text-slate-500 group-hover:text-[#79d6a1]" />
                    )}
                  </div>
                  <h2 className="mt-5 text-2xl font-black tracking-tight text-white group-hover:text-[#79d6a1]">{post.frontmatter.title}</h2>
                  <p className="mt-3 text-pretty leading-7 text-slate-100/80">{post.frontmatter.excerpt}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
