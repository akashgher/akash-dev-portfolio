import Link from "next/link";
import { ExternalLink, Code2, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Card, Eyebrow } from "@/components/ui";
import { getProjectCards } from "@/lib/content";

export default async function SimpleProjectsPage() {
  const projects = await getProjectCards();

  return (
    <SiteShell routeKey="projects">
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="max-w-4xl relative">
          <div className="absolute -left-8 -top-8 h-4 w-4 border-l border-t border-electric/40" />
          <Eyebrow className="text-electric font-mono text-xs uppercase tracking-widest">Interactive schematics</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">
            Projects & Builds
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            A collection of web experiments, open source repositories, and playable demos.
            Powered by a simple JSON structure.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="group relative flex h-full flex-col overflow-hidden p-0 border border-dashed border-white/10 bg-white/[0.01] hover:border-electric/40 transition-colors">
              <div className="absolute top-2 left-2 text-[10px] font-mono text-white/20">+{project.id}</div>
              <div className="absolute top-2 right-2 text-[10px] font-mono text-white/20">v1.0</div>
              <div className="absolute bottom-2 left-2 text-[10px] font-mono text-white/20">+</div>
              <div className="absolute bottom-2 right-2 text-[10px] font-mono text-white/20">+</div>
              <Link href={`/projects/${project.id}`} className="relative mt-6 border-y border-dashed border-white/10 block group/img">
                <DemoImage 
                  src={project.coverImage} 
                  alt={project.title} 
                  label="Blueprint" 
                  className="aspect-[16/10] w-full mix-blend-luminosity opacity-80 group-hover/img:mix-blend-normal group-hover/img:opacity-100 transition-all duration-500" 
                />
              </Link>

              <div className="flex flex-1 flex-col p-6 z-10">
                <Link href={`/projects/${project.id}`}>
                  <h2 className="text-xl font-bold tracking-tight text-white hover:text-electric font-mono transition-colors flex items-center gap-2 group/title">
                    {project.title}
                    <ArrowRight size={16} className="opacity-0 -translate-x-2 transition-all group-hover/title:opacity-100 group-hover/title:translate-x-0" />
                  </h2>
                </Link>
                <p className="mt-4 flex-1 text-sm leading-6 text-slate-400">
                  {project.feature}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {project.liveDemoUrl && (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-electric px-4 py-2.5 text-xs font-black text-[#050b14] transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                    >
                      Live Demo <ExternalLink size={14} />
                    </a>
                  )}
                  {project.sourceCodeUrl && (
                    <a
                      href={project.sourceCodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-slate-200 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                    >
                      Source Code <Code2 size={14} />
                    </a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
