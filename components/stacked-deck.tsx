"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn, money, formatDate } from "@/lib/utils";
import { Badge, Card } from "./ui";
import { DemoImage } from "./media";
import { PenTool, ChevronLeft, ChevronRight } from "lucide-react";

interface StackedDeckProps {
  items: any[];
  type: "works" | "services" | "products" | "notes";
  height?: string;
  maxWidth?: string;
  className?: string;
}

export function StackedDeck({ 
  items, 
  type,
  height = "480px", 
  maxWidth = "350px",
  className
}: StackedDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(315);
  const gap = 16;

  // Sync state if items change
  useEffect(() => {
    setCurrentIndex(0);
  }, [items]);

  // Responsive sizing hook to properly fit in small mobile screen sizes
  useEffect(() => {
    const handleResize = () => {
      const computedWidth = Math.min(315, window.innerWidth - 40);
      setCardWidth(computedWidth);
    };
    
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setCurrentIndex(items.length - 1);
    }
  };

  const handleDotClick = (targetIndex: number) => {
    setCurrentIndex(targetIndex);
  };

  const renderCardContent = (item: any) => {
    // Frosted glass mask — smooth gradient from clear image to blurred text area
    const glassMask: React.CSSProperties = {
      maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
    };

    switch (type) {
      case "works":
        return (
          <Link href={`/casestudies/${item.slug}`} className="block h-full group">
            <div className="relative h-full overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-black">
              {/* Full-bleed cover image */}
              <div className="absolute inset-0 z-0">
                <DemoImage
                  src={item.frontmatter.coverImage}
                  alt={item.frontmatter.title}
                  className="h-full w-full !rounded-none"
                />
              </div>
              {/* Frosted glass overlay — bottom 30% text area */}
              <div
                className="absolute bottom-0 left-0 right-0 h-[36%] backdrop-blur-2xl bg-black/30 z-[2]"
                style={glassMask}
              />
              {/* Extra bottom gradient for text readability */}
              <div className="absolute bottom-0 left-0 right-0 h-[30%] bg-gradient-to-t from-black/50 to-transparent z-[3]" />
              {/* Top badge */}
              <div className="absolute top-4 left-4 z-20">
                <Badge className="bg-orbit/80 text-[#25110d] border-none font-black text-[9px] px-2.5 py-1 backdrop-blur-md">FEATURED</Badge>
              </div>
              {/* Content pinned to bottom */}
              <div className="relative h-full flex flex-col justify-end px-5 pb-5 z-10">
                <h3 className="text-lg font-black text-white leading-tight drop-shadow-lg group-hover:text-orbit transition-colors line-clamp-2">{item.frontmatter.title}</h3>
                <p className="mt-1.5 text-[11px] leading-[1.5] text-white/75 line-clamp-2 drop-shadow-md">{item.frontmatter.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(item.frontmatter.techStack || []).slice(0, 3).map((tech: string) => (
                    <Badge key={tech} className="bg-white/[0.12] border-white/[0.15] text-[9px] font-semibold text-white/80 backdrop-blur-md">{tech}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </Link>
        );
      case "services":
        return (
          <div className="relative h-full overflow-hidden rounded-[1.75rem] border border-white/[0.08]" style={{ background: 'linear-gradient(160deg, #211d30 0%, rgb(22,18,32) 100%)' }}>
            {/* Decorative gradient orbs */}
            <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-laser/[0.06] blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-orbit/[0.05] blur-3xl" />
            <div className="relative z-10 h-full flex flex-col justify-center p-5">
              <p className="text-[10px] uppercase tracking-[0.24em] text-slate-500">{item.engagement || "Engagement"}</p>
              <h3 className="mt-3 text-lg font-black text-white">{item.title}</h3>
              <p className="mt-3 text-[11px] leading-[1.65] text-slate-300/65 line-clamp-5">{item.summary}</p>
            </div>
          </div>
        );
      case "products":
        return (
          <Link href={`/store/product/${item.slug}`} className="block h-full group">
            <div className="relative h-full overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-black">
              {/* Full-bleed cover image */}
              <div className="absolute inset-0 z-0">
                <DemoImage
                  src={item.previewImages?.[0]}
                  alt={item.title}
                  className="h-full w-full !rounded-none"
                />
              </div>
              {/* Frosted glass overlay — bottom 30% text area */}
              <div
                className="absolute bottom-0 left-0 right-0 h-[36%] backdrop-blur-2xl bg-black/30 z-[2]"
                style={glassMask}
              />
              {/* Extra bottom gradient for text readability */}
              <div className="absolute bottom-0 left-0 right-0 h-[30%] bg-gradient-to-t from-black/50 to-transparent z-[3]" />
              {/* Category badge */}
              <div className="absolute top-4 left-4 z-20">
                <Badge className="bg-electric/80 text-white border-none text-[9px] font-bold px-2.5 py-1 backdrop-blur-md">{item.category?.[0]}</Badge>
              </div>
              {/* Content pinned to bottom */}
              <div className="relative h-full flex flex-col justify-end px-5 pb-5 z-10">
                <h3 className="text-lg font-black text-white drop-shadow-lg group-hover:text-electric transition-colors line-clamp-2">{item.title}</h3>
                <p className="mt-1.5 text-[11px] leading-[1.5] text-white/70 line-clamp-2 drop-shadow-md">{item.shortDesc}</p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xl font-black text-orbit drop-shadow-lg">{money(item.priceCents, item.currency)}</p>
                  <Badge className="bg-white/[0.12] border-white/[0.15] text-[9px] font-semibold text-white/80 backdrop-blur-md">{item.version || "v1.0"}</Badge>
                </div>
              </div>
            </div>
          </Link>
        );
      case "notes":
        return (
          <Link href={`/blogs/${item.slug}`} className="block h-full group">
            <div className="relative h-full overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-black">
              {/* Full-bleed cover image */}
              <div className="absolute inset-0 z-0">
                <DemoImage
                  src={item.frontmatter.coverImage}
                  alt={item.frontmatter.title}
                  className="h-full w-full !rounded-none"
                />
              </div>
              {/* Frosted glass overlay — bottom 30% text area */}
              <div
                className="absolute bottom-0 left-0 right-0 h-[36%] backdrop-blur-2xl bg-black/30 z-[2]"
                style={glassMask}
              />
              {/* Extra bottom gradient for text readability */}
              <div className="absolute bottom-0 left-0 right-0 h-[30%] bg-gradient-to-t from-black/50 to-transparent z-[3]" />
              {/* Content pinned to bottom */}
              <div className="relative h-full flex flex-col justify-end px-5 pb-5 z-10">
                <p className="text-[9px] uppercase tracking-[0.22em] text-white/55 drop-shadow-sm">{formatDate(item.frontmatter.publishedAt || "")}</p>
                <h3 className="mt-1.5 text-lg font-black text-white drop-shadow-lg group-hover:text-laser transition-colors line-clamp-2">{item.frontmatter.title}</h3>
                <p className="mt-1.5 text-[11px] leading-[1.5] text-white/70 line-clamp-2 drop-shadow-md">{item.frontmatter.excerpt}</p>
              </div>
            </div>
          </Link>
        );
      default:
        return null;
    }
  };

  return (
    <div className={cn("relative flex flex-col items-center lg:hidden w-full overflow-x-clip overflow-y-visible min-w-0", className)}>
      <div 
        className="relative w-full overflow-x-clip overflow-y-visible flex items-center py-6" 
        style={{ height }}
      >
        <motion.div
          drag="x"
          dragConstraints={{
            left: -((items.length - 1) * (cardWidth + gap)),
            right: 0
          }}
          dragElastic={0.25}
          onDragEnd={(_, info) => {
            const threshold = 50;
            if (info.offset.x < -threshold && currentIndex < items.length - 1) {
              setCurrentIndex((prev) => prev + 1);
            } else if (info.offset.x > threshold && currentIndex > 0) {
              setCurrentIndex((prev) => prev - 1);
            }
          }}
          animate={{
            x: -currentIndex * (cardWidth + gap)
          }}
          transition={{
            type: "spring",
            stiffness: 280,
            damping: 30,
            mass: 0.8
          }}
          className="h-full flex items-stretch py-4 select-none cursor-grab active:cursor-grabbing"
          style={{
            paddingLeft: "24px",
            paddingRight: "24px",
            gap: `${gap}px`
          }}
        >
          {items.map((item, idx) => {
            const isActive = idx === currentIndex;
            return (
              <motion.div
                key={item.slug || item.id || item.title || idx}
                animate={{
                  scale: isActive ? 1.0 : 0.92,
                  opacity: isActive ? 1.0 : 0.45,
                }}
                transition={{
                  type: "spring",
                  stiffness: 280,
                  damping: 30
                }}
                style={{
                  width: `${cardWidth}px`,
                  flexShrink: 0
                }}
                className="pointer-events-auto h-full flex flex-col"
              >
                {renderCardContent(item)}
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Control Dots row */}
      <div className="flex items-center justify-center gap-1.5 mt-2 select-none">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => handleDotClick(i)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === currentIndex 
                ? "w-6 bg-orbit" 
                : "w-1.5 bg-white/20 hover:bg-white/40"
            )}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
