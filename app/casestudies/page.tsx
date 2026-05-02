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

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {projects.map((project, index) => {
            const isFeatured = index === 0;
            return (
              <Link href={`/casestudies/${project.slug}`} key={project.slug} className={isFeatured ? "md:col-span-2" : ""}>
                <Card className="group relative h-full overflow-hidden p-0 transition-all duration-500 hover:ring-2 hover:ring-[#ff7edb]/40 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#ff7edb]/20 before:absolute before:right-5 before:top-5 before:z-10 before:h-14 before:w-14 before:rounded-full before:border before:border-[#ff7edb]/30 before:bg-[#ff7edb]/10 before:transition-transform before:duration-500 group-hover:before:scale-110 before:content-[''] after:absolute after:right-12 after:top-14 after:z-10 after:h-9 after:w-9 after:rounded-full after:border after:border-[#7dd3fc]/30 after:bg-[#7dd3fc]/10 after:transition-transform after:duration-500 group-hover:after:-translate-y-2 after:content-['']">
                  <div className={isFeatured ? "grid gap-0 md:grid-cols-[1fr_1fr] lg:grid-cols-[1.1fr_1fr] h-full" : "flex flex-col h-full"}>
                    <DemoImage 
                      src={project.frontmatter.coverImage} 
                      alt={project.frontmatter.title} 
                      label={project.frontmatter.discipline || "Case study"} 
                      className={isFeatured ? "min-h-[300px] md:h-full border-b border-white/10 md:border-b-0 md:border-r" : "h-64 sm:h-72 border-b border-white/10 shrink-0"} 
                    />

                    <div className={`p-8 sm:p-10 flex flex-col justify-center ${!isFeatured ? "flex-grow" : ""}`}>
                      <div className="flex items-start justify-between gap-6">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#ff7edb]/90">{project.frontmatter.discipline || "Case study"}</p>
                          <h2 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight text-white transition-colors group-hover:text-[#ff7edb]">
                            {project.frontmatter.title}
                          </h2>
                        </div>
                        {siteConfig.icons.sections.enabled && siteConfig.icons.sections.casestudiesCards ? (
                          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#ff7edb]/25 bg-[#ff7edb]/10 text-[#ff7edb] transition-all duration-500 group-hover:rotate-12 group-hover:scale-110">
                            <Palette size={20} />
                          </div>
                        ) : (
                          <ArrowUpRight className="text-slate-500 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#ff7edb]" size={28} />
                        )}
                      </div>
                      <p className="mt-5 text-pretty leading-relaxed text-slate-300">
                        {project.frontmatter.summary}
                      </p>
                      
                      <div className="mt-8 flex flex-wrap gap-2">
                        {(project.frontmatter.tags || project.frontmatter.techStack || []).slice(0, 4).map((tag) => (
                          <Badge key={tag} className="bg-white/5 hover:bg-white/10 border-white/10 text-slate-200 transition-colors">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      {project.frontmatter.metrics?.length ? (
                        <div className={`mt-auto pt-8 grid gap-3 ${isFeatured ? 'sm:grid-cols-3' : 'grid-cols-2'}`}>
                          {project.frontmatter.metrics.slice(0, isFeatured ? 3 : 2).map((metric) => (
                            <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-colors group-hover:bg-white/[0.04]">
                              <p className="text-2xl font-black text-white">{metric.value}</p>
                              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">{metric.label}</p>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
