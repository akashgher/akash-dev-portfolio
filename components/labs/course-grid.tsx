"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CourseCard } from "@/components/labs/course-card";
import type { Course } from "@/lib/content";

const filterTabs = ["All", "React", "Game Dev", "AI/ML"];

export function CourseGrid({ courses }: { courses: Course[] }) {
  const [activeFilter, setActiveFilter] = useState("All");

  const filtered =
    activeFilter === "All"
      ? courses
      : courses.filter((c) => c.category === activeFilter);

  return (
    <div>
      {/* Filter tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const isActive = tab === activeFilter;
          return (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`relative rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                isActive
                  ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]"
                  : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:text-slate-200"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="course-filter-pill"
                  className="absolute inset-0 rounded-full border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)]"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          );
        })}
      </div>

      {/* Course grid */}
      <motion.div
        layout
        className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((course) => (
            <motion.div
              key={course.slug}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            >
              <CourseCard course={course} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-lg text-slate-400">
            No courses in this category yet. Check back soon!
          </p>
        </div>
      )}
    </div>
  );
}
