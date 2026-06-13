"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, Layers, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { DemoImage } from "@/components/media";
import type { Course } from "@/lib/content";

const levelConfig = {
  Beginner: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/15 border-emerald-500/25",
    barColor: "bg-emerald-500",
    barWidth: "w-1/3",
  },
  Intermediate: {
    color: "text-sky-400",
    bg: "bg-sky-500/15 border-sky-500/25",
    barColor: "bg-sky-500",
    barWidth: "w-2/3",
  },
  Advanced: {
    color: "text-purple-400",
    bg: "bg-purple-500/15 border-purple-500/25",
    barColor: "bg-purple-500",
    barWidth: "w-full",
  },
};

export function CourseCard({ course }: { course: Course }) {
  const lvl = levelConfig[course.level] || levelConfig.Beginner;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <a
        href={`/labs/course/${course.slug}`}
        className="block h-full"
      >
        <Card className="group flex h-full flex-col overflow-hidden p-0 ring-1 ring-white/[0.03] hover:ring-[color:var(--shell-accent-soft)]">
          {/* Image header */}
          <div className="relative">
            <DemoImage
              src={course.image}
              alt={course.title}
              className="aspect-[16/9] border-b border-white/10"
            />
            {/* Level badge */}
            <span
              className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md ${lvl.bg} ${lvl.color}`}
            >
              {course.level}
            </span>
            {/* Pricing badge */}
            {course.isFree ? (
              <span className="absolute right-3 top-3 rounded-md bg-emerald-500 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-950 shadow-md">
                Free
              </span>
            ) : (
              <span className="absolute right-3 top-3 rounded-md bg-amber-500 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-950 shadow-md">
                Paid - Preview
              </span>
            )}
          </div>

          {/* Content */}
          <div className="flex flex-1 flex-col p-6">
            {/* Category + tags */}
            <div className="flex flex-wrap gap-2">
              <Badge className="border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
                {course.category}
              </Badge>
              {course.tags.slice(0, 2).map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>

            {/* Title */}
            <h3 className="mt-4 text-xl font-black tracking-tight text-white transition-colors group-hover:text-[color:var(--shell-accent)]">
              {course.title}
            </h3>

            {/* Description */}
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-200/80">
              {course.description}
            </p>

            {/* Meta row */}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} />
                {course.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers size={13} />
                {course.modules} modules
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen size={13} />
                {course.instructor}
              </span>
            </div>

            {/* Difficulty bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em]">
                <span className="text-slate-500">Difficulty</span>
                <span className={lvl.color}>{course.level}</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${lvl.barColor} ${lvl.barWidth} transition-all duration-700`}
                />
              </div>
            </div>

            {/* CTA */}
            <div className="mt-auto pt-5">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[color:var(--shell-accent)] transition-colors group-hover:text-white">
                {course.isFree ? "Start Free Course" : "Start Learning"}{" "}
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </div>
          </div>
        </Card>
      </a>
    </motion.div>
  );
}
