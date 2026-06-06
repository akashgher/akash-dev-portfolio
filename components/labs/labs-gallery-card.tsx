"use client";

import { motion } from "framer-motion";
import { DemoImage } from "@/components/media";
import type { LabExperiment } from "@/lib/content";

export function LabsGalleryCard({
  lab,
  accent = "#7fd4ff",
}: {
  lab: LabExperiment;
  accent?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.06] transition-all duration-300 group-hover:bg-white/[0.07] group-hover:ring-white/[0.12]">
        {/* Thumbnail */}
        <div className="relative aspect-[16/10] overflow-hidden">
          <DemoImage
            src={lab.image || ""}
            alt={lab.title}
            tone="cosmos"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Status badge */}
          {lab.status && (
            <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/70 backdrop-blur-md">
              {lab.status}
            </span>
          )}

          {/* Title overlay at bottom */}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-sm font-bold leading-tight text-white line-clamp-1 group-hover:text-[color:var(--shell-accent)] transition-colors">
              {lab.title}
            </h3>
            {lab.focus && (
              <p className="mt-0.5 text-[10px] font-medium tracking-wide" style={{ color: accent }}>
                {lab.focus}
              </p>
            )}
          </div>
        </div>

        {/* Tags row */}
        {lab.tags && lab.tags.length > 0 && (
          <div className="flex gap-1 px-3 py-2 overflow-hidden">
            {lab.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 text-[9px] font-semibold text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
