"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Play, FileText, BookOpen, Globe } from "lucide-react";
import type { Resource } from "@/components/labs/resource-card";

type ResourceType = "video" | "article" | "docs" | "tutorial";

const typeIcons: Record<ResourceType, typeof Play> = {
  video: Play,
  article: FileText,
  docs: BookOpen,
  tutorial: Globe,
};

const typeAccent: Record<ResourceType, string> = {
  video: "#f87171",
  article: "#fbbf24",
  docs: "#38bdf8",
  tutorial: "#34d399",
};

export function ResourceGalleryCard({ resource }: { resource: Resource }) {
  const Icon = typeIcons[resource.type] || Globe;
  const accent = typeAccent[resource.type] || "#94a3b8";

  return (
    <motion.a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -3, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group block"
    >
      <div className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.06] transition-all duration-300 group-hover:bg-white/[0.06] group-hover:ring-white/[0.12]">
        <div
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
          style={{ background: `${accent}16`, color: accent }}
        >
          <Icon size={13} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-bold leading-tight text-white line-clamp-2 transition-colors group-hover:text-[color:var(--shell-accent)]">
            {resource.title}
          </h4>
          <p className="mt-0.5 text-[10px] text-slate-500 truncate">{resource.source}</p>
        </div>
        <ArrowUpRight
          size={10}
          className="mt-0.5 shrink-0 text-slate-600 transition-all group-hover:text-[color:var(--shell-accent)]"
        />
      </div>
    </motion.a>
  );
}
