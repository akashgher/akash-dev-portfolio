"use client";

import { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface TopicBarProps {
  topics: string[];
  activeTopic: string;
  onTopicChange: (topic: string) => void;
  className?: string;
  hideArrows?: boolean;
}

export function TopicBar({ topics, activeTopic, onTopicChange, className, hideArrows = false }: TopicBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!sentinelRef.current || !containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const isPinned = document.documentElement.dataset.navPinned === "true";
      const margin = isPinned ? 61 : 0;
      
      // We are stuck ONLY if the container is at its sticky threshold 
      // AND the sentinel has scrolled past that threshold
      setIsSticky(rect.top <= margin + 1 && sentinelRef.current.getBoundingClientRect().bottom < margin);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); 
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [topics]);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const scrollAmount = direction === "left" ? -clientWidth / 2 : clientWidth / 2;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <>
      <div ref={sentinelRef} className="absolute -top-px left-0 h-px w-full pointer-events-none" aria-hidden="true" />
      <div 
        ref={containerRef}
      className={cn(
        "topic-bar-container z-50 transition-all duration-500",
        isSticky && "topic-bar-stuck",
        className
      )}
      style={{
        maskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent), linear-gradient(to right, transparent, black 40px, black calc(100% - 40px), transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent), linear-gradient(to right, transparent, black 40px, black calc(100% - 40px), transparent)',
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in'
      }}
    >
      <div className="relative group max-w-7xl mx-auto">
        {/* Left Fade/Arrow */}
        {showLeftArrow && !hideArrows && (
          <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center pr-16 bg-gradient-to-r from-[color:var(--shell-bg)] via-[color:var(--shell-bg)]/80 to-transparent pointer-events-none">
            <button
              onClick={() => scroll("left")}
              className="grid h-8 w-8 place-items-center rounded-full bg-slate-200/90 dark:bg-white/10 text-slate-800 dark:text-white/70 hover:bg-slate-300 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white transition-all shadow-xl backdrop-blur-xl pointer-events-auto border border-white/10 ml-1"
            >
              <ChevronLeft size={16} />
            </button>
          </div>
        )}

        {/* Right Fade/Arrow */}
        {showRightArrow && !hideArrows && (
          <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center pl-16 bg-gradient-to-l from-[color:var(--shell-bg)] via-[color:var(--shell-bg)]/80 to-transparent pointer-events-none">
            <button
              onClick={() => scroll("right")}
              className="grid h-8 w-8 place-items-center rounded-full bg-slate-200/90 dark:bg-white/10 text-slate-800 dark:text-white/70 hover:bg-slate-300 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white transition-all shadow-xl backdrop-blur-xl pointer-events-auto border border-white/10 mr-1"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}

        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex items-center justify-center gap-2 overflow-x-auto scrollbar-none py-4 px-4 touch-pan-x select-none"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 40px, black calc(100% - 40px), transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 40px, black calc(100% - 40px), transparent)'
          }}
        >
          {/* Leading Spacer */}
          <div className="w-10 shrink-0" />
          
          <button
            onClick={() => onTopicChange("All")}
            className={cn(
              "whitespace-nowrap rounded-lg px-4 py-1.5 text-[13px] font-black transition-all",
              activeTopic === "All"
                ? "bg-slate-900 !text-white dark:bg-white dark:!text-slate-950 ring-2 ring-slate-400/50 dark:ring-0"
                : "bg-[color:var(--topic-bar-bg)] !text-[color:var(--topic-bar-text)] hover:opacity-80"
            )}
          >
            All
          </button>
          {topics.map((topic, index) => {
            if (topic === "|") {
              return (
                <div 
                  key={`sep-${index}`} 
                  className="h-6 w-px bg-white/10 mx-2 shrink-0 self-center" 
                  aria-hidden="true" 
                />
              );
            }

            const topicLower = topic.toLowerCase();
            const isReact = topicLower === "react";
            const isPixi = topicLower === "pixijs";
            const isNext = topicLower === "next.js";
            const isTS = topicLower === "typescript";
            const isMern = topicLower === "mern";
            const isFullstack = topicLower === "fullstack";
            const isSaas = topicLower === "saas";
            const isEcommerce = topicLower === "e-commerce";
            const isUiUx = topicLower === "ui/ux";
            const isGsap = topicLower === "gsap";
            const isCasino = topicLower === "casino";
            const isOpenSource = topicLower === "open source";

    const getTopicStyle = () => {
      if (activeTopic !== topic) {
        return "bg-[color:var(--topic-bar-bg)] !text-[color:var(--topic-bar-text)] hover:opacity-80";
      }
      
      if (isReact) return "bg-[#61dafb] !text-[#0a192f] shadow-[0_0_15px_rgba(97,218,251,0.4)]";
      if (isPixi) return "bg-[#e91e63] !text-white shadow-[0_0_15px_rgba(233,30,99,0.4)]";
      if (isNext) return "bg-slate-900 !text-white dark:bg-white dark:!text-black shadow-[0_0_15px_rgba(255,255,255,0.4)]";
      if (isTS) return "bg-[#3178c6] !text-white shadow-[0_0_15px_rgba(49,120,198,0.4)]";
      if (isMern) return "bg-[#47A248] !text-white shadow-[0_0_15px_rgba(71,162,72,0.4)]";
      if (isGsap) return "bg-[#88ce02] !text-black shadow-[0_0_15px_rgba(136,206,2,0.4)]";
      if (isCasino) return "bg-[#ffb300] !text-black shadow-[0_0_15px_rgba(255,179,0,0.4)]";
      if (isFullstack) return "bg-[#7c3aed] !text-white shadow-[0_0_15px_rgba(124,58,237,0.4)]";
      if (isSaas) return "bg-[#0ea5e9] !text-white shadow-[0_0_15px_rgba(14,165,233,0.4)]";
      if (isEcommerce) return "bg-[#ec4899] !text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]";
      if (isUiUx) return "bg-[#06b6d4] !text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]";
      if (isOpenSource) return "bg-[#f97316] !text-white shadow-[0_0_15px_rgba(249,115,22,0.4)]";
      
      return "bg-slate-900 !text-white dark:bg-white dark:!text-slate-950 ring-2 ring-slate-400/50 dark:ring-0";
    };

            const getTopicIcon = () => {
              if (isReact) return (
                <svg width="16" height="16" viewBox="-11.5 -10.23174 23 20.46348" className="fill-current">
                  <circle cx="0" cy="0" r="2.05" />
                  <g fill="none" stroke="currentColor" strokeWidth="1">
                    <ellipse rx="11" ry="4.2" />
                    <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                    <ellipse rx="11" ry="4.2" transform="rotate(120)" />
                  </g>
                </svg>
              );
              if (isNext) return (
                <svg width="14" height="14" viewBox="0 0 128 128" fill="currentColor">
                  <path d="M64 0C28.7 0 0 28.7 0 64s28.7 64 64 64 64-28.7 64-64S99.3 0 64 0zm31.8 91.5l-33.1-42.5v42.5h-8.8V36.5h8.8l31.5 40.5V36.5h8.8v55h-7.2zm-12.2-31.5c.3-1.2.6-2.4.9-3.6h.1c-.3 1.2-.6 2.4-.9 3.6z" />
                  <path d="M78.8 36.5h-5.2v23.5h5.2V36.5z" />
                </svg>
              );
              if (isTS) return (
                <svg width="14" height="14" viewBox="0 0 128 128" fill="currentColor">
                  <path d="M1.5 63.9c0 34.5 28 62.5 62.5 62.5s62.5-28 62.5-62.5S98.4 1.4 64 1.4 1.5 29.4 1.5 63.9zm30.3-25.1h45.2v8.1H59.4v39.1h-8.9V46.9H31.8v-8.1zm50.6 24c0-3 1.3-5.2 4-6.6 2.7-1.4 6-2.1 10-2.1 3.5 0 6.6.6 9.3 1.7V64c-2.4-1.3-4.9-1.9-7.5-1.9-1.8 0-3.3.4-4.5 1.1s-1.8 1.8-1.8 3.2c0 1.2.5 2.2 1.5 3 1 .8 2.5 1.6 4.6 2.5 3 .9 5.4 1.8 7.3 2.8 1.9 1 3.4 2.2 4.6 3.7 1.2 1.5 1.8 3.4 1.8 5.8 0 3.1-1.3 5.6-3.8 7.3-2.5 1.7-5.9 2.6-10.1 2.6-4.5 0-8.5-.9-12.1-2.8v-8.5c2.9 1.9 6.2 2.8 9.8 2.8 2.2 0 4-.5 5.5-1.5s2.2-2.3 2.2-4.2c0-1.2-.5-2.2-1.4-2.9-.9-.7-2.4-1.5-4.5-2.3-3.1-1.1-5.6-2.1-7.5-3.1-1.9-1-3.5-2.2-4.7-3.7-1.1-1.5-1.7-3.4-1.7-5.6z" />
                </svg>
              );
              return null;
            };

            return (
              <button
                key={topic}
                onClick={() => onTopicChange(topic)}
                className={cn(
                  "whitespace-nowrap rounded-lg px-4 py-1.5 text-[13px] font-bold transition-all flex items-center justify-center",
                  getTopicStyle()
                )}
                title={topic}
              >
                <span>{topic}</span>
              </button>
            );
          })}
          
          {/* Trailing Spacer to prevent overlap with right arrow */}
          <div className="w-10 shrink-0" />
        </div>
      </div>
    </div>
    </>
  );
}
