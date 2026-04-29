import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx } from "@/lib/content";

export default async function WritingsIndexPage() {
  const writings = await getAllMdx("writings");

  return (
    <SiteShell routeKey="writings">
      <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <Eyebrow className="text-[#ffd08a]">Writings</Eyebrow>
        <h1 className="mt-4 max-w-4xl text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Short essays on feel, craft, atmosphere, and visual systems.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100/80">A quieter route theme for reflective notes and creative direction ideas.</p>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {writings.map((post) => (
            <Link href={`/writings/${post.slug}`} key={post.slug}>
              <Card className="group h-full overflow-hidden p-0">
                <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone="paper" className="aspect-[16/9] border-b border-white/10" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <Badge>{post.frontmatter.publishedAt}</Badge>
                    <ArrowUpRight className="text-slate-500 group-hover:text-[#ffd08a]" />
                  </div>
                  <h2 className="mt-6 text-3xl font-black tracking-tight text-white group-hover:text-[#ffd08a]">{post.frontmatter.title}</h2>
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
