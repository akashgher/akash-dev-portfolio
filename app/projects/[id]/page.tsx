import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { GalleryLightbox } from "@/components/gallery-lightbox";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getProjectCards } from "@/lib/content";

export async function generateStaticParams() {
  const projects = await getProjectCards();
  return projects.map((project) => ({ id: project.id }));
}

export default async function ProjectSinglePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projects = await getProjectCards();
  const project = projects.find((p) => p.id === id);
  if (!project) notFound();

  return (
    <SiteShell routeKey="projects">
      <article className="relative min-h-screen pb-24">
        {/* Cinematic Netflix-style Hero */}
        <div className="relative h-[65vh] min-h-[500px] w-full max-h-[800px] overflow-hidden">
          {/* Background Image & Overlays */}
          <div className="absolute inset-0 z-0">
            <img 
              src={project.coverImage} 
              alt={project.title} 
              className="h-full w-full object-cover mix-blend-luminosity opacity-40 scale-105" 
            />
            {/* Cinematic Fade Gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b16] via-[#0d0b16]/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d0b16]/90 via-[#0d0b16]/30 to-transparent" />
            <div className="absolute inset-0 bg-black/20" />
          </div>

          {/* Hero Content Overlay */}
          <div className="absolute inset-0 z-10 flex flex-col justify-end">
            <div className="site-container w-full px-6 pb-16">
              <div className="max-w-4xl relative">
                {/* Back button — now above title */}
                <Link
                  href="/projects"
                  className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-sm font-semibold text-white/80 backdrop-blur-md transition hover:border-white/30 hover:bg-black/50 hover:text-white no-print"
                >
                  <ArrowLeft size={14} />
                  All Projects
                </Link>

                <div className="absolute -left-6 -top-6 h-4 w-4 border-l-2 border-t-2 border-electric/60" />
                <Eyebrow className="mb-4 text-electric font-mono text-xs uppercase tracking-widest drop-shadow-md">
                  Project Feature
                </Eyebrow>
                <h1 className="text-balance text-6xl font-black tracking-[-0.04em] text-white md:text-7xl lg:text-8xl drop-shadow-2xl">
                  {project.title}
                </h1>
                <p className="mt-6 text-pretty text-xl leading-9 text-slate-200/90 drop-shadow-lg font-medium max-w-2xl">
                  {project.feature}
                </p>

                {project.tags && project.tags.length > 0 && (
                  <div className="mt-8 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                        <Badge className="bg-white/10 border-white/20 text-white font-mono backdrop-blur-md px-4 py-1.5 text-xs shadow-lg hover:bg-electric hover:text-[#050b14] transition-all cursor-pointer">
                          {tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <section className="site-container px-6 py-20">
          <Card className="mb-12 p-6 border border-dashed border-white/10 bg-white/[0.02] backdrop-blur-md">
            <div className="grid gap-6 sm:grid-cols-3">
              <Meta label="Role" value={project.role || "Developer"} />
              <Meta label="ID" value={project.id} />
              <Meta label="Tech Stack" value={(project.techStack || []).join(", ")} />
            </div>
          </Card>

          <div className="grid gap-8 lg:grid-cols-[0.72fr_0.28fr]">
          <div className="space-y-8">
            <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/[0.02] p-6 backdrop-blur md:p-10 relative">
              <div className="absolute top-4 left-4 text-[10px] font-mono text-white/20">+</div>
              <div className="absolute top-4 right-4 text-[10px] font-mono text-white/20">+</div>
              <div className="absolute bottom-4 left-4 text-[10px] font-mono text-white/20">+</div>
              <div className="absolute bottom-4 right-4 text-[10px] font-mono text-white/20">+</div>

              <h3 className="text-2xl font-bold text-white font-mono mb-6">Overview</h3>
              <p className="text-lg leading-relaxed text-slate-300">
                {project.description || "No description provided for this project."}
              </p>
              
              {project.featuresList && project.featuresList.length > 0 && (
                <>
                  <h3 className="text-2xl font-bold text-white font-mono mt-12 mb-6">Key Features</h3>
                  <ul className="list-inside list-disc space-y-3 text-slate-300 text-lg marker:text-electric">
                    {project.featuresList.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {project.gallery && project.gallery.length > 0 && (
              <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/[0.02] p-6 backdrop-blur md:p-10 relative">
                <div className="absolute top-4 left-4 text-[10px] font-mono text-white/20">+</div>
                <div className="absolute top-4 right-4 text-[10px] font-mono text-white/20">+</div>
                
                <h3 className="text-2xl font-bold text-white font-mono mb-6">Gallery</h3>
                <GalleryLightbox images={project.gallery} />
              </div>
            )}
          </div>
          
          <aside className="space-y-4">
            <Card className="border border-dashed border-white/10 bg-white/[0.01]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-mono">Actions</p>
              <div className="mt-6 flex flex-col gap-3">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex justify-center items-center gap-2 rounded-full bg-electric px-4 py-3 text-sm font-black text-[#050b14] transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] w-full"
                  >
                    Live Demo <ExternalLink size={18} strokeWidth={2.5} />
                  </a>
                )}
                {project.sourceCodeUrl && (
                  <a
                    href={project.sourceCodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex justify-center items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.1] hover:text-white w-full hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                  >
                    Source Code 
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                  </a>
                )}
              </div>
            </Card>
            
            <Card className="border border-dashed border-white/10 bg-white/[0.01]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-mono">Tech Stack</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(project.techStack || []).map((tech) => (
                  <span key={tech} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-mono text-slate-300">{tech}</span>
                ))}
              </div>
            </Card>
          </aside>
        </div>
        </section>
      </article>
    </SiteShell>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-mono">{label}</p>
      <p className="mt-1 font-medium text-slate-200 font-mono text-sm">{value}</p>
    </div>
  );
}
