import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Library, LayoutGrid, PenLine } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Card, Eyebrow, Badge } from "@/components/ui";
import { getContentByTag } from "@/lib/content";
import { DemoImage } from "@/components/media";

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag: rawTag } = await params;
  const tag = decodeURIComponent(rawTag);
  const data = await getContentByTag(tag);

  const totalResults = data.blogs.length + data.casestudies.length + data.writings.length + data.projects.length;

  if (totalResults === 0) {
    return (
      <SiteShell routeKey="home">
        <section className="site-container px-6 py-32 text-center">
          <Eyebrow>No results found</Eyebrow>
          <h1 className="mt-4 text-4xl font-black text-white">No content tagged with "{tag}"</h1>
          <Link href="/" className="mt-8 inline-flex items-center gap-2 text-electric hover:underline">
            <ArrowLeft size={16} /> Back to home
          </Link>
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell routeKey="home">
      <section className="site-container px-6 py-20 md:py-24">
        <div className="mb-16">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
            <ArrowLeft size={14} /> Back to explore
          </Link>
          <Eyebrow className="text-electric">Topic archive</Eyebrow>
          <h1 className="mt-4 text-5xl font-black tracking-tight text-white md:text-7xl capitalize">
            {tag}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-400">
            Discovered {totalResults} items related to this topic across all collections.
          </p>
        </div>

        <div className="grid gap-12">
          {/* Projects Section */}
          {data.projects.length > 0 && (
            <div>
              <div className="mb-6 flex items-center gap-3 border-b border-white/5 pb-4">
                <LayoutGrid className="text-electric" size={20} />
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Projects</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.projects.map((p) => (
                  <Link key={p.id} href={`/projects/${p.id}`}>
                    <Card className="group h-full overflow-hidden p-0 hover:border-electric/40 transition-all">
                      <DemoImage src={p.coverImage} alt={p.title} className="aspect-video" />
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-white group-hover:text-electric transition-colors">{p.title}</h3>
                        <p className="mt-2 text-xs text-slate-400 line-clamp-2">{p.feature}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Case Studies Section */}
          {data.casestudies.length > 0 && (
            <div>
              <div className="mb-6 flex items-center gap-3 border-b border-white/5 pb-4">
                <Library className="text-[#ff7edb]" size={20} />
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Case Studies</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.casestudies.map((c) => (
                  <Link key={c.slug} href={`/casestudies/${c.slug}`}>
                    <Card className="group h-full overflow-hidden p-0 hover:border-[#ff7edb]/40 transition-all">
                      <DemoImage src={c.frontmatter.coverImage} alt={c.frontmatter.title} className="aspect-video" />
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-white group-hover:text-[#ff7edb] transition-colors">{c.frontmatter.title}</h3>
                        <p className="mt-2 text-xs text-slate-400 line-clamp-2">{c.frontmatter.summary}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Blogs Section */}
          {data.blogs.length > 0 && (
            <div>
              <div className="mb-6 flex items-center gap-3 border-b border-white/5 pb-4">
                <BookOpen className="text-earth" size={20} />
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Engineering Blogs</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.blogs.map((b) => (
                  <Link key={b.slug} href={`/blogs/${b.slug}`}>
                    <Card className="group h-full overflow-hidden p-0 hover:border-earth/40 transition-all">
                      <DemoImage src={b.frontmatter.coverImage} alt={b.frontmatter.title} className="aspect-video" />
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-white group-hover:text-earth transition-colors">{b.frontmatter.title}</h3>
                        <p className="mt-2 text-xs text-slate-400 line-clamp-2">{b.frontmatter.excerpt || b.frontmatter.summary}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Writings Section */}
          {data.writings.length > 0 && (
            <div>
              <div className="mb-6 flex items-center gap-3 border-b border-white/5 pb-4">
                <PenLine className="text-paper" size={20} />
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Essays & Notes</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.writings.map((w) => (
                  <Link key={w.slug} href={`/writings/${w.slug}`}>
                    <Card className="group h-full overflow-hidden p-0 hover:border-paper/40 transition-all">
                      <DemoImage src={w.frontmatter.coverImage} alt={w.frontmatter.title} className="aspect-video" />
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-white group-hover:text-paper transition-colors">{w.frontmatter.title}</h3>
                        <p className="mt-2 text-xs text-slate-400 line-clamp-2">{w.frontmatter.excerpt || w.frontmatter.summary}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
