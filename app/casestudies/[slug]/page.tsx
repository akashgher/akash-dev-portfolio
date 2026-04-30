import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ExternalLink } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getMdxBySlug } from "@/lib/content";

export async function generateStaticParams() {
  const projects = await getAllMdx("casestudies");
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getMdxBySlug("casestudies", slug);
  if (!project || project.frontmatter.status !== "published") notFound();

  return (
    <SiteShell routeKey="casestudies">
      <article className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-end">
          <div>
            <Eyebrow className="text-[#ff7edb]">Creative case study</Eyebrow>
            <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{project.frontmatter.title}</h1>
            <p className="mt-6 max-w-3xl text-pretty text-xl leading-9 text-slate-200/80">{project.frontmatter.summary}</p>

            <div className="mt-8 flex flex-wrap gap-2">
              {(project.frontmatter.techStack || []).map((tech) => <Badge key={tech}>{tech}</Badge>)}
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
              <a href={project.frontmatter.videoUrl} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#ff7edb] hover:text-white">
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

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.72fr_0.28fr]">
          <div className="mdx rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-soft backdrop-blur md:p-10">
            <MDXRemote source={project.content} />
          </div>
          <aside className="space-y-4">
            <Card>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">File source</p>
              <p className="mt-3 break-all text-sm text-slate-200/80">content/casestudies/{project.slug}.mdx</p>
            </Card>
            <Card>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Next step</p>
              <p className="mt-3 text-sm leading-6 text-slate-200/75">Edit frontmatter for images, tags, metrics, video URLs, and publish status. No database migrations required.</p>
            </Card>
          </aside>
        </div>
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
