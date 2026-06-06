"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CourseGalleryCard } from "@/components/labs/course-gallery-card";
import type { Course } from "@/lib/content";

const PER_PAGE = 8;

export function PaginatedCourses({ courses }: { courses: Course[] }) {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(courses.length / PER_PAGE);
  const start = page * PER_PAGE;
  const visible = courses.slice(start, start + PER_PAGE);

  return (
    <div>
      {/* Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((course) => (
            <CourseGalleryCard key={course.slug} course={course} />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] text-slate-400 transition-all hover:bg-white/[0.12] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className="relative h-2 rounded-full transition-all duration-300"
                style={{
                  width: page === i ? 24 : 8,
                  background: page === i ? "#e879f9" : "rgba(255,255,255,0.12)",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] text-slate-400 transition-all hover:bg-white/[0.12] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>

          <span className="ml-2 text-[11px] text-slate-600">
            {page + 1} / {totalPages}
          </span>
        </div>
      )}
    </div>
  );
}
