"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, FileText, Play, Globe } from "lucide-react";

type ResourceType = "video" | "article" | "docs" | "tutorial";

export type Resource = {
  title: string;
  source: string;
  url: string;
  type: ResourceType;
};

const typeIcons: Record<ResourceType, typeof Play> = {
  video: Play,
  article: FileText,
  docs: BookOpen,
  tutorial: Globe,
};

const typeColors: Record<ResourceType, string> = {
  video: "text-red-400 bg-red-500/10 border-red-500/20",
  article: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  docs: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  tutorial: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

export function ResourceCard({ resource }: { resource: Resource }) {
  const Icon = typeIcons[resource.type] || Globe;
  const colorClass = typeColors[resource.type] || typeColors.tutorial;

  return (
    <motion.a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-all hover:border-[color:var(--shell-accent-soft)] hover:bg-white/[0.07]"
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${colorClass}`}
      >
        <Icon size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-bold text-white transition-colors group-hover:text-[color:var(--shell-accent)]">
          {resource.title}
        </h4>
        <p className="mt-1 text-xs text-slate-400">{resource.source}</p>
      </div>
      <ArrowUpRight
        size={14}
        className="mt-0.5 shrink-0 text-slate-500 transition-all group-hover:text-[color:var(--shell-accent)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </motion.a>
  );
}
