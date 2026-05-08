"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge, Eyebrow } from "@/components/ui";
import { ProjectCard } from "@/lib/content";

export function ProjectHero({ project }: { project: ProjectCard }) {
  const [activeImage, setActiveImage] = useState(project.coverImage);
  
  const snapshots = [project.coverImage, ...(project.gallery || [])].filter(Boolean);
  const uniqueSnapshots = Array.from(new Set(snapshots)).slice(0, 3);

  return (
    <div className="relative h-[65vh] min-h-[600px] md:min-h-[700px] w-full max-h-[900px] overflow-hidden">
      {/* Background Image & Overlays */}
      <div className="absolute inset-0 z-0">
        <img 
          src={activeImage} 
          alt={project.title} 
          className="h-full w-full object-cover mix-blend-luminosity opacity-40 scale-105 transition-opacity duration-500" 
        />
        {/* Cinematic Fade Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b16] via-[#0d0b16]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0b16]/90 via-[#0d0b16]/30 to-transparent" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Hero Content Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end pt-32">
        <div className="site-container w-full px-6 pb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-4xl relative">
            {/* Back button */}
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
                {project.tags.map((tag: string) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                    <Badge className="bg-white/10 border-white/20 text-white font-mono backdrop-blur-md px-4 py-1.5 text-xs shadow-lg hover:bg-electric hover:text-[#050b14] transition-all cursor-pointer">
                      {tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {uniqueSnapshots.length > 1 && (
            <div className="flex gap-3 pb-2 md:pb-0 shrink-0 max-w-full md:max-w-md items-end px-1">
              {uniqueSnapshots.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img as string)}
                  className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-lg outline outline-2 outline-offset-2 transition-all duration-300 ${
                    activeImage === img ? "outline-electric shadow-[0_0_15px_rgba(53,215,255,0.5)] z-10 opacity-100" : "outline-white/20 hover:outline-white/50 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img as string} alt={`Snapshot ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
