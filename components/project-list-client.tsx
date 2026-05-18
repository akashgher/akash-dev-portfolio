"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, ArrowRight } from "lucide-react";
import { TopicBar } from "./topic-bar";
import { Card, Badge } from "./ui";
import { DemoImage } from "./media";
import type { ProjectCard } from "@/lib/content";

interface ProjectListClientProps {
  projects: ProjectCard[];
  accentColor?: string;
}

export function ProjectListClient({ projects, accentColor = "electric" }: ProjectListClientProps) {
  const [activeTopic, setActiveTopic] = useState("All");

  const topics = [
    "MERN", "React", "Next.js", "TypeScript", "PixiJS", "Fullstack",
    "|",
    "SaaS", "E-Commerce", "UI/UX", "Casino", "Open Source"
  ];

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

  return (
    <div className="space-y-12">
      <TopicBar 
        topics={topics} 
        activeTopic={activeTopic} 
        onTopicChange={setActiveTopic} 
        hideArrows={true}
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project, index) => (
          <Card 
            key={project.id} 
            className="project-card group relative flex h-full flex-col overflow-hidden p-0 border border-dashed border-white/10 bg-white/[0.01] hover:border-electric/40 transition-all duration-300 transform-gpu backface-hidden"
          >
            <div className="absolute top-2 left-2 text-[10px] font-mono text-white/20 select-none">+{project.id}</div>
            <div className="absolute top-2 right-2 text-[10px] font-mono text-white/20 select-none">v1.0</div>
            
            <Link href={`/projects/${project.id}`} className="relative mt-6 border-y border-dashed border-white/10 block group/img overflow-hidden">
              <DemoImage 
                src={project.coverImage} 
                alt={project.title} 
                priority={index < 2}
                label="Blueprint" 
                className="aspect-[16/10] w-full mix-blend-luminosity opacity-80 group-hover/img:mix-blend-normal group-hover/img:opacity-100 group-hover/img:scale-105 transition-all duration-700 ease-out transform-gpu" 
              />
            </Link>

            <div className="flex flex-1 flex-col p-6 z-10">
              <Link href={`/projects/${project.id}`}>
                <h2 className="text-xl font-bold tracking-tight text-white hover:text-electric font-mono transition-colors flex items-center gap-2 group/title">
                  {project.title}
                  <ArrowRight size={16} className="opacity-0 -translate-x-2 transition-all duration-300 group-hover/title:opacity-100 group-hover/title:translate-x-0" />
                </h2>
              </Link>
              <p className="mt-4 flex-1 text-sm leading-6 text-slate-400 line-clamp-3">
                {project.feature}
              </p>

              <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-electric px-4 py-2.5 text-xs font-black text-[#050b14] transition-all hover:scale-[1.03] hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] active:scale-[0.98]"
                  >
                    Live Demo <ExternalLink size={15} strokeWidth={2.5} />
                  </a>
                )}
                {project.sourceCodeUrl && (
                  <a
                    href={project.sourceCodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition-all hover:scale-[1.03] hover:border-white/40 hover:bg-white/[0.1] hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-[0.98]"
                  >
                    Source Code 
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
                    >
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                  </a>
                )}
                {project.caseStudyUrl && (
                  <Link
                    href={project.caseStudyUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition-all hover:scale-[1.03] hover:border-white/40 hover:bg-white/[0.1] hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-[0.98]"
                  >
                    Case Study <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      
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
