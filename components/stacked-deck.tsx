"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { cn, money, formatDate } from "@/lib/utils";
import { Badge, Card } from "./ui";
import { DemoImage } from "./media";
import { PenTool } from "lucide-react";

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
  const [stack, setStack] = useState(items);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleSwipe = () => {
    setStack((prev) => {
      const newStack = [...prev];
      const top = newStack.shift();
      if (top) newStack.push(top);
      return newStack;
    });
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  return (
    <div className={cn("relative flex flex-col items-center md:hidden", className)}>
      <div 
        className="relative w-full flex items-center justify-center px-4" 
        style={{ height }}
      >
        <div className="relative w-full h-full" style={{ maxWidth }}>
          <AnimatePresence initial={false}>
            {stack.slice(0, 3).reverse().map((item, index) => (
              <SwipeCard 
                key={item.slug || item.id || index} 
                item={item} 
                type={type}
                index={2 - index} // 0 is top
                onSwipe={handleSwipe}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress Indicators */}
      <div className="flex justify-center gap-2 mt-6">
        {items.map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === currentIndex ? "w-6 bg-orbit" : "w-1.5 bg-white/20"
            )}
          />
        ))}
      </div>
    </div>
  );
}

function SwipeCard({ 
  item, 
  index, 
  type,
  onSwipe
}: { 
  item: any; 
  index: number; 
  type: string;
  onSwipe: () => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  
  const isTop = index === 0;

  const renderContent = () => {
    switch (type) {
      case "works":
        return (
          <Link href={`/casestudies/${item.slug}`} className="block h-full group">
            <Card className="h-full overflow-hidden p-0 shadow-2xl border-white/10 bg-[#161220] flex flex-col transition-colors group-hover:border-orbit/30">
              <div className="relative aspect-[16/9] overflow-hidden shrink-0">
                <DemoImage src={item.frontmatter.coverImage} alt={item.frontmatter.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#161220] via-[#161220]/20 to-transparent" />
                <div className="absolute top-4 left-4">
                  <Badge className="bg-orbit text-[#25110d] border-none font-black text-[9px] px-2 py-0.5">FEATURED</Badge>
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.25em] text-orbit">{item.frontmatter.impact || "Case Study"}</p>
                  <span className="text-[10px] font-bold text-slate-500">{item.frontmatter.year || "2024"}</span>
                </div>
                <h3 className="text-2xl font-black text-white leading-tight group-hover:text-orbit transition-colors">{item.frontmatter.title}</h3>
                
                <div className="mt-4 flex flex-wrap gap-2">
                  {(item.frontmatter.techStack || []).slice(0, 5).map((tech: string) => <Badge key={tech} className="bg-white/5 border-white/10 text-[10px] font-bold text-slate-500">{tech}</Badge>)}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-400 line-clamp-4">{item.frontmatter.summary}</p>
              </div>
            </Card>
          </Link>
        );
      case "services":
        return (
          <Card className="h-full bg-[#1c1926] border-white/10 p-6 flex flex-col justify-center shadow-xl">
            <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">{item.engagement || "Engagement"}</p>
            <h3 className="mt-3 text-xl font-black text-white">{item.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 line-clamp-5">{item.summary}</p>
          </Card>
        );
      case "products":
        return (
          <Link href={`/store/product/${item.slug}`} className="block h-full">
            <Card className="group h-full overflow-hidden p-0 bg-[#161220] border-white/10 shadow-2xl flex flex-col">
              <DemoImage src={item.previewImages?.[0]} alt={item.title} label={item.category?.[0]} className="aspect-[4/3] border-b border-white/10" />
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center justify-between gap-3">
                  <Badge>{item.version || "v1.0"}</Badge>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">{item.difficulty || "ready"}</p>
                </div>
                <h3 className="mt-4 text-xl font-black text-white group-hover:text-electric transition-colors">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 line-clamp-4">{item.shortDesc}</p>
                <p className="mt-auto pt-4 text-2xl font-black text-orbit">{money(item.priceCents, item.currency)}</p>
              </div>
            </Card>
          </Link>
        );
      case "notes":
        return (
          <Link href={`/blogs/${item.slug}`} className="block h-full group">
            <Card className="h-full overflow-hidden p-0 bg-[#161220] border-white/10 shadow-2xl flex flex-col">
              <DemoImage src={item.frontmatter.coverImage} alt={item.frontmatter.title} className="aspect-[16/10] border-b border-white/10" />
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">{formatDate(item.frontmatter.publishedAt || "")}</p>
                <h3 className="mt-3 text-xl font-black text-white group-hover:text-laser transition-colors">{item.frontmatter.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 line-clamp-5">{item.frontmatter.excerpt}</p>
                <div className="mt-auto pt-4 flex justify-end">
                  <PenTool size={18} className="text-laser opacity-60" />
                </div>
              </div>
            </Card>
          </Link>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      style={{ 
        x: isTop ? x : index * 16, 
        rotate: isTop ? rotate : index * 2, 
        opacity: isTop ? opacity : 1 - index * 0.2,
        zIndex: 10 - index,
        willChange: "transform, opacity"
      }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={1}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 100 || Math.abs(info.velocity.x) > 500) {
          onSwipe();
        }
      }}
      animate={{
        scale: 1 - index * 0.05,
        y: index * 8,
        opacity: 1 - index * 0.15,
      }}
      transition={{ 
        type: "spring", 
        stiffness: 180, 
        damping: 25, 
        mass: 0.8
      }}
      exit={{ 
        x: x.get() < 0 ? -500 : 500, 
        rotate: x.get() < 0 ? -25 : 25,
        opacity: 0, 
        scale: 0.9, 
        transition: { 
          duration: 0.45, 
          ease: [0.32, 0.72, 0, 1] 
        } 
      }}
      className="absolute inset-0 w-full h-full p-1"
    >
      <motion.div 
        className="h-full w-full pointer-events-auto"
        whileHover={isTop ? { scale: 1.01 } : {}}
        whileTap={isTop ? { scale: 0.98 } : {}}
      >
        {renderContent()}
      </motion.div>
    </motion.div>
  );
}
