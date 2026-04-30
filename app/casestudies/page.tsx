import Link from "next/link";
import { ArrowUpRight, Palette } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getSiteConfig } from "@/lib/content";

export default async function CaseStudiesIndexPage() {
  const [projects, siteConfig] = await Promise.all([getAllMdx("casestudies"), getSiteConfig()]);

  return (
    <SiteShell routeKey="casestudies">
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="max-w-4xl">
          <Eyebrow className="text-[#ff7edb]">Doodle case studies</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Case studies for HTML5 games, playful product UI, and creative development systems.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            Every project below is an MDX file in <code>content/casestudies</code>, so you can edit the story, metadata, imagery, tech stack, and metrics without a database.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {projects.map((project, index) => (
            <Link href={`/casestudies/${project.slug}`} key={project.slug} className={index === 0 ? "md:col-span-2" : ""}>
              <Card className="group relative h-full overflow-hidden p-0 before:absolute before:right-5 before:top-5 before:z-10 before:h-14 before:w-14 before:rounded-full before:border before:border-[#ff7edb]/30 before:bg-[#ff7edb]/10 before:content-[''] after:absolute after:right-12 after:top-14 after:z-10 after:h-9 after:w-9 after:rounded-full after:border after:border-[#7dd3fc]/30 after:bg-[#7dd3fc]/10 after:content-['']">
                <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
                  <DemoImage src={project.frontmatter.coverImage} alt={project.frontmatter.title} label={project.frontmatter.discipline || "Case study"} className="min-h-72 border-b border-white/10 md:border-b-0 md:border-r" />

                  <div className="p-7">
                    <div className="flex items-start justify-between gap-6">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{project.frontmatter.discipline || "Case study"}</p>
                        <h2 className="mt-3 text-3xl font-black tracking-tight text-white group-hover:text-[#ff7edb]">{project.frontmatter.title}</h2>
                      </div>
                      {siteConfig.icons.sections.enabled && siteConfig.icons.sections.casestudiesCards ? (
                        <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[#ff7edb]/25 bg-[#ff7edb]/10 text-[#ff7edb]">
                          <Palette size={17} />
                        </div>
                      ) : (
                        <ArrowUpRight className="text-slate-500 transition group-hover:text-[#ff7edb]" />
                      )}
                    </div>
                    <p className="mt-4 text-pretty leading-7 text-slate-200/80">{project.frontmatter.summary}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {(project.frontmatter.tags || project.frontmatter.techStack || []).slice(0, 4).map((tag) => <Badge key={tag}>{tag}</Badge>)}
                    </div>
                    {project.frontmatter.metrics?.length ? (
                      <div className="mt-7 grid gap-3 sm:grid-cols-3">
                        {project.frontmatter.metrics.slice(0, 3).map((metric) => (
                          <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                            <p className="text-xl font-black text-white">{metric.value}</p>
                            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">{metric.label}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
