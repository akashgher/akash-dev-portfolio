"use client";

import { motion } from "framer-motion";
import { Clock, Layers, ArrowRight } from "lucide-react";
import { DemoImage } from "@/components/media";
import type { Course } from "@/lib/content";

const levelColors: Record<string, string> = {
  Beginner: "#34d399",
  Intermediate: "#38bdf8",
  Advanced: "#c084fc",
};

export function CourseGalleryCard({ course }: { course: Course }) {
  const lvlColor = levelColors[course.level] || "#94a3b8";

  return (
    <motion.a
      href={`/labs/course/${course.slug}`}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group block"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.06] transition-all duration-300 group-hover:bg-white/[0.07] group-hover:ring-white/[0.14]">
        {/* Thumbnail — compact */}
        <div className="relative aspect-[16/9] shrink-0 overflow-hidden">
          <DemoImage
            src={course.image}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Level */}
          <span
            className="absolute left-2 top-2 rounded-full px-2 py-[2px] text-[9px] font-bold uppercase tracking-[0.1em] backdrop-blur-md"
            style={{
              background: `${lvlColor}20`,
              color: lvlColor,
              border: `1px solid ${lvlColor}25`,
            }}
          >
            {course.level}
          </span>

          {/* Pricing badge */}
          {course.isFree ? (
            <span className="absolute right-2 top-2 rounded-md bg-emerald-500 px-2 py-[2.5px] text-[8px] font-black uppercase tracking-[0.1em] text-slate-950 shadow-md">
              Free
            </span>
          ) : (
            <span className="absolute right-2 top-2 rounded-md bg-amber-500 px-2 py-[2.5px] text-[8px] font-black uppercase tracking-[0.1em] text-slate-950 shadow-md">
              Paid - Preview
            </span>
          )}
        </div>

        {/* Content — tight */}
        <div className="flex flex-1 flex-col px-3.5 py-3">
          {/* Title */}
          <h3 className="text-[13px] font-bold leading-snug text-white line-clamp-1 transition-colors group-hover:text-[color:var(--shell-accent)]">
            {course.title}
          </h3>

          {/* Description */}
          <p className="mt-1 text-[10px] leading-[1.4] text-slate-500 line-clamp-1">
            {course.description}
          </p>

          {/* Meta */}
          <div className="mt-2 flex items-center gap-2.5 text-[9px] text-slate-500">
            <span className="inline-flex items-center gap-0.5">
              <Clock size={9} /> {course.duration}
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Layers size={9} /> {course.modules}m
            </span>
            <span
              className="ml-auto rounded-full px-1.5 py-[1px] text-[8px] font-bold uppercase"
              style={{ background: `${lvlColor}15`, color: lvlColor }}
            >
              {course.category}
            </span>
          </div>

          {/* CTA */}
          <div className="mt-auto pt-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[color:var(--shell-accent)] transition-colors group-hover:text-white">
              {course.isFree ? "Start Free" : "Start Learning"}
              <ArrowRight size={9} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </motion.a>
  );
}
