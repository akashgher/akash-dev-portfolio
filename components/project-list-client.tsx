"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { ExternalLink, ArrowRight } from "lucide-react";
import { TopicBar } from "./topic-bar";
import { Card, Badge } from "./ui";
import { DemoImage } from "./media";
import type { ProjectCard } from "@/lib/content";
import { LazyCard } from "@/components/ui/lazy-card";
import { ProjectCardSkeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { isSlowNetwork } from "@/lib/utils";

interface ProjectListClientProps {
  projects: ProjectCard[];
  accentColor?: string;
}

const PAGE_SIZE = 6;

export function ProjectListClient({ projects, accentColor = "electric" }: ProjectListClientProps) {
  const [activeTopic, setActiveTopic] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [isChangingPage, setIsChangingPage] = useState(false);

  const topics = [
    "MERN", "React", "Next.js", "TypeScript", "PixiJS", "Fullstack",
    "|",
    "SaaS", "E-Commerce", "UI/UX", "Casino", "Open Source"
  ];

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
    if (isSlowNetwork()) {
      setIsChangingPage(true);
      const timer = setTimeout(() => setIsChangingPage(false), 350);
      return () => clearTimeout(timer);
    } else {
      setIsChangingPage(false);
    }
  }, [activeTopic]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (isSlowNetwork()) {
      setIsChangingPage(true);
      const timer = setTimeout(() => setIsChangingPage(false), 350);
      // Scroll smoothly to top of grid
      const element = document.getElementById("projects-grid-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return () => clearTimeout(timer);
    } else {
      setIsChangingPage(false);
      const element = document.getElementById("projects-grid-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const filteredProjects = useMemo(() => {
    if (activeTopic === "All") return projects;
    const normalized = activeTopic.toLowerCase();
    
    return projects.filter(p => {
      const combined = [...(p.tags || []), ...(p.techStack || [])].map(t => t.toLowerCase());
      const allText = [p.title, p.feature, p.description, ...(p.tags || []), ...(p.techStack || [])].join(" ").toLowerCase();
      
      if (normalized === "game") {
        return combined.some(t => t.includes("game"));
      }
      if (normalized === "web") {
        return combined.some(t => t.includes("web") || t.includes("portfolio") || t.includes("landing") || t.includes("app"));
      }
      if (normalized === "mern") {
        return combined.some(t => t.includes("mern") || t.includes("mongodb") || t.includes("express"));
      }
      if (normalized === "react") {
        return combined.some(t => t.includes("react"));
      }
      if (normalized === "fullstack") {
        return combined.some(t => t.includes("full stack") || t.includes("fullstack") || t.includes("stripe") || t.includes("backend"));
      }
      if (normalized === "pixijs") {
        return combined.some(t => t.includes("pixijs") || t.includes("pixi js") || t.includes("webgl"));
      }
      if (normalized === "saas") {
        return allText.includes("saas") || allText.includes("dashboard") || allText.includes("admin");
      }
      if (normalized === "e-commerce") {
        return allText.includes("commerce") || allText.includes("store") || allText.includes("stripe");
      }
      if (normalized === "ui/ux") {
        return allText.includes("design") || allText.includes("ui") || allText.includes("ux") || allText.includes("interface");
      }
      if (normalized === "next.js") {
        return combined.some(t => t.includes("next.js") || t.includes("nextjs"));
      }
      if (normalized === "typescript") {
        return combined.some(t => t.includes("typescript") || t.includes("ts"));
      }
      if (normalized === "gsap") {
        return combined.some(t => t.includes("gsap"));
      }
      if (normalized === "casino") {
        return combined.some(t => t.includes("casino") || t.includes("slot") || t.includes("roulette"));
      }
      if (normalized === "open source") {
        return allText.includes("open source") || !!p.sourceCodeUrl;
      }
      
      return combined.some(t => t === normalized);
    });
  }, [projects, activeTopic]);

  const totalPages = Math.ceil(filteredProjects.length / PAGE_SIZE);
  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProjects.slice(start, start + PAGE_SIZE);
  }, [filteredProjects, currentPage]);

  return (
    <div id="projects-grid-section" className="space-y-12">
      <TopicBar 
        topics={topics} 
        activeTopic={activeTopic} 
        onTopicChange={setActiveTopic} 
        hideArrows={true}
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isChangingPage ? (
          Array.from({ length: Math.min(PAGE_SIZE, filteredProjects.length || 3) }).map((_, idx) => (
            <ProjectCardSkeleton key={`skeleton-${idx}`} />
          ))
        ) : (
          paginatedProjects.map((project, index) => {
            const glassMask = {
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
            };
            return (
              <LazyCard key={project.id} skeleton={<ProjectCardSkeleton />}>
                <Card 
                  className="project-card group relative flex flex-col overflow-hidden p-0 border border-white/10 bg-black hover:border-electric/40 hover:shadow-glow transition-all duration-300 transform-gpu backface-hidden min-h-[460px] h-full"
                >
                  {/* Full-bleed cover image */}
                  <div className="absolute inset-0 z-0">
                    <DemoImage 
                      src={project.coverImage} 
                      alt={project.title} 
                      priority={index < 2}
                      className="h-full w-full !rounded-none mix-blend-luminosity opacity-70 group-hover:mix-blend-normal group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out transform-gpu" 
                    />
                  </div>

                  {/* Frosted glass overlay — bottom 52% text area */}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-[52%] backdrop-blur-2xl bg-black/30 z-[2]"
                    style={glassMask}
                  />
                  {/* Extra bottom gradient for text readability */}
                  <div className="absolute bottom-0 left-0 right-0 h-[42%] bg-gradient-to-t from-black/60 to-transparent z-[3]" />

                  <div className="absolute top-3 left-3 text-[10px] font-mono text-white/40 select-none z-20">+{project.id}</div>
                  <div className="absolute top-3 right-3 text-[10px] font-mono text-white/40 select-none z-20">v1.0</div>
                  
                  {/* Blueprint Badge */}
                  <div className="absolute top-9 left-3 z-20">
                    <Badge className="bg-white/10 text-white border-white/20 text-[9px] font-mono backdrop-blur-md px-2 py-0.5">BLUEPRINT</Badge>
                  </div>

                  {/* Content pinned to bottom */}
                  <div className="relative flex-1 flex flex-col justify-end p-6 z-10 min-h-[460px]">
                    <Link href={`/projects/${project.id}`}>
                      <h2 className="text-xl font-bold tracking-tight text-white hover:text-electric font-mono transition-colors flex items-center gap-2 group/title drop-shadow-lg">
                        {project.title}
                        <ArrowRight size={16} className="opacity-0 -translate-x-2 transition-all duration-300 group-hover/title:opacity-100 group-hover/title:translate-x-0" />
                      </h2>
                    </Link>
                    <p className="mt-3 text-sm leading-6 text-slate-200/80 drop-shadow-md line-clamp-3">
                      {project.feature}
                    </p>

                    <div className="mt-5 flex flex-row sm:flex-col sm:items-stretch sm:justify-start items-center justify-between gap-3 sm:gap-4 relative z-20 w-full">
                      {/* Project tags */}
                      <div className="flex flex-wrap gap-1.5 min-w-0">
                        {(project.tags || []).slice(0, 2).map((tag) => (
                          <Badge 
                            key={tag} 
                            className="text-[9px] bg-white/[0.08] border-white/[0.12] text-white/75 backdrop-blur-md font-semibold truncate max-w-[85px] sm:max-w-none"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 sm:shrink">
                        {project.liveDemoUrl && (
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Live Demo"
                            className="inline-flex items-center justify-center rounded-full bg-electric text-[#050b14] transition-all hover:scale-[1.08] hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] active:scale-[0.95] w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 text-xs font-black gap-2 shrink-0"
                          >
                            <span className="hidden sm:inline">Live Demo</span>
                            <ExternalLink size={15} strokeWidth={2.5} className="shrink-0" />
                          </a>
                        )}
                        {project.sourceCodeUrl && (
                          <a
                            href={project.sourceCodeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Source Code"
                            className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.05] text-white backdrop-blur-md transition-all hover:scale-[1.08] hover:border-white/40 hover:bg-white/[0.1] hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-[0.95] w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 text-xs font-bold gap-2 shrink-0"
                          >
                            <span className="hidden sm:inline">Source Code</span>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="shrink-0"
                            >
                              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                              <path d="M9 18c-4.51 2-5-2-7-2" />
                            </svg>
                          </a>
                        )}
                        {project.caseStudyUrl && (
                          <Link
                            href={project.caseStudyUrl}
                            title="Case Study"
                            className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.05] text-white backdrop-blur-md transition-all hover:scale-[1.08] hover:border-white/40 hover:bg-white/[0.1] hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-[0.95] w-9 h-9 shrink-0"
                          >
                            <ArrowRight size={15} className="shrink-0" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </LazyCard>
            );
          })
        )}
      </div>

      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={handlePageChange} 
      />
      
      {filteredProjects.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-slate-400">No projects found for this topic.</p>
          <button 
            onClick={() => setActiveTopic("All")}
            className="mt-4 text-electric hover:underline font-bold"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
