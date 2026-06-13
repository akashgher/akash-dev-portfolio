import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { CodeBlock } from "@/components/code-block";
import { getAllMdx, getMdxBySlug, getSiteConfig } from "@/lib/content";
import { TableOfContents } from "@/components/table-of-contents";
import { extractTocItems } from "@/lib/toc";
import { readingTime, formatDate, parseMarkdownTables } from "@/lib/utils";
import { ArticleActions } from "@/components/article-actions";
import { Clock } from "lucide-react";
import { RecommendedArticles } from "@/components/recommended-articles";
import { AuthorBadge } from "@/components/author-badge";

export async function generateStaticParams() {
  const projects = await getAllMdx("casestudies");
  return projects.map((project) => ({ slug: project.slug }));
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

const mdxComponents = {
  h2: ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(typeof children === "string" ? children : "");
    return <h2 id={id}>{children}</h2>;
  },
  h3: ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(typeof children === "string" ? children : "");
    return <h3 id={id}>{children}</h3>;
  },
  h4: ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(typeof children === "string" ? children : "");
    return <h4 id={id}>{children}</h4>;
  },
  pre: ({ children }: { children?: React.ReactNode }) => {
    const codeElement = (children as any)?.props;
    return (
      <CodeBlock className={codeElement?.className}>
        {codeElement?.children}
      </CodeBlock>
    );
  },
};

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, siteConfig] = await Promise.all([
    getMdxBySlug("casestudies", slug),
    getSiteConfig(),
  ]);
  if (!project || project.frontmatter.status !== "published") notFound();
  const tocItems = siteConfig.showToc ? extractTocItems(project.content) : [];
  const time = readingTime(project.content);

  return (
    <SiteShell routeKey="casestudies">
      <article className="site-container px-6 pt-10 pb-20 relative">
        <Link
          href="/casestudies"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 backdrop-blur transition hover:border-[color:var(--shell-accent-soft)] hover:bg-[color:var(--shell-accent-bg)] hover:text-[color:var(--shell-accent)] mb-8 no-print"
        >
          <ArrowLeft size={14} />
          All Case Studies
        </Link>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-end">
          <div>
            <Eyebrow className="text-[color:var(--shell-accent)] mb-4">Creative case study</Eyebrow>
            <h1 className="text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl leading-tight">{project.frontmatter.title}</h1>
            
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-white/[0.04] text-slate-300">
                  {project.frontmatter.publishedAt ? formatDate(project.frontmatter.publishedAt) : project.frontmatter.year}
                </Badge>
                <AuthorBadge />
                <Badge className="flex items-center gap-1.5 bg-white/[0.04] text-slate-400">
                  <Clock size={12} />
                  {time} min read
                </Badge>
                {(project.frontmatter.tags || []).map((tag) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                    <Badge className="bg-white/[0.04] text-slate-400 uppercase tracking-wider text-[10px] hover:bg-[color:var(--shell-accent)] hover:text-white transition-all cursor-pointer">
                      {tag}
                    </Badge>
                  </Link>
                ))}
              </div>
              <ArticleActions 
                title={project.frontmatter.title} 
                slug={slug}
                type="casestudies"
                summary={project.frontmatter.summary || project.frontmatter.impact}
              />
            </div>

            <p className="mt-8 max-w-3xl text-pretty text-xl leading-9 text-slate-200/80">{project.frontmatter.summary}</p>

            <div className="mt-8 flex flex-wrap gap-2">
              {(project.frontmatter.techStack || []).map((tech) => (
                <Link key={tech} href={`/tags/${encodeURIComponent(tech)}`}>
                  <Badge className="hover:bg-[color:var(--shell-accent)] hover:text-white transition-all cursor-pointer">{tech}</Badge>
                </Link>
              ))}
            </div>
          </div>

          <Card className="p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {project.frontmatter.client ? <Meta label="Client" value={project.frontmatter.client} /> : null}
              {project.frontmatter.role ? <Meta label="Role" value={project.frontmatter.role} /> : null}
              {project.frontmatter.year ? <Meta label="Year" value={project.frontmatter.year} /> : null}
              {project.frontmatter.discipline ? <Meta label="Discipline" value={project.frontmatter.discipline} /> : null}
            </div>
            {project.frontmatter.videoUrl ? (
              <a href={project.frontmatter.videoUrl} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[color:var(--shell-accent)] hover:text-white">
                View prototype reference <ExternalLink size={15} />
              </a>
            ) : null}
          </Card>
        </div>

        <div className="mt-12 overflow-hidden rounded-[2.25rem] border border-white/10 shadow-glow">
          <DemoImage src={project.frontmatter.coverImage} alt={project.frontmatter.title} tone="default" label="Doodle concept visual" className="min-h-[460px]" />
          <div className="border-t border-white/10 bg-[#1b1330]/80 p-6 backdrop-blur">
            <p className="max-w-4xl text-3xl font-black tracking-tight text-white md:text-5xl">{project.frontmatter.impact || "Polished production-ready experience"}</p>
            <p className="mt-4 max-w-2xl text-slate-200/75">The hero image is loaded from the MDX <code>coverImage</code> field. Replace the demo URL with your own gameplay capture, PixiJS canvas screenshot, or rendered artwork.</p>
          </div>
        </div>

        {project.frontmatter.metrics?.length ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {project.frontmatter.metrics.map((metric) => (
              <Card key={metric.label}>
                <p className="text-3xl font-black text-white">{metric.value}</p>
                <p className="mt-2 text-sm uppercase tracking-[0.2em] text-slate-400">{metric.label}</p>
              </Card>
            ))}
          </div>
        ) : null}

        <div className="mt-12">
          <div className="mdx rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-soft backdrop-blur md:p-10">
            <MDXRemote source={parseMarkdownTables(project.content)} components={mdxComponents} />
          </div>
        </div>
        <TableOfContents items={tocItems} />
        <RecommendedArticles collection="casestudies" currentSlug={slug} accentColor="[color:var(--shell-accent)]" />
      </article>
    </SiteShell>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
      <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{label}</p>
      <p className="mt-2 font-semibold text-white">{value}</p>
    </div>
  );
}
