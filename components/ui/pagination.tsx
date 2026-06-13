"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className={cn("flex items-center justify-center gap-2 mt-12 py-4", className)}>
      {/* Prev Button */}
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-slate-400 backdrop-blur-md transition-all hover:scale-105 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:hover:scale-100 disabled:hover:bg-white/[0.03] disabled:hover:text-slate-400 disabled:cursor-not-allowed"
        aria-label="Previous Page"
      >
        <ChevronLeft size={16} />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1.5">
        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={cn(
                "h-10 min-w-10 px-3 place-items-center rounded-full text-xs font-bold font-mono transition-all duration-300 border",
                isActive
                  ? "bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] border-[color:var(--shell-accent)] shadow-[0_0_15px_var(--shell-accent-soft)]"
                  : "bg-white/[0.02] border-white/10 text-slate-400 hover:border-[color:var(--shell-accent-soft)] hover:bg-white/[0.06] hover:text-white hover:scale-105"
              )}
            >
              {page}
            </button>
          );
        })}
      </div>

      {/* Next Button */}
      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-slate-400 backdrop-blur-md transition-all hover:scale-105 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:hover:scale-100 disabled:hover:bg-white/[0.03] disabled:hover:text-slate-400 disabled:cursor-not-allowed"
        aria-label="Next Page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
