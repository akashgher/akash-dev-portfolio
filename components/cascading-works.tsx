"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { Badge, Card } from "./ui";
import { DemoImage } from "./media";
import { cn } from "@/lib/utils";

export function CascadingWorks({ items }: { items: any[] }) {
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
    <div className="relative mt-12 flex flex-col items-center md:hidden">
      <div className="relative h-[540px] w-full max-w-[350px] flex items-center justify-center px-4">
        <AnimatePresence initial={false}>
          {stack.slice(0, 3).reverse().map((item, index) => (
            <SwipeCard 
              key={item.slug} 
              item={item} 
              index={2 - index} // 0 is top
              onSwipe={handleSwipe}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Progress Indicators (Pill Style) */}
      <div className="flex justify-center gap-2 mt-8">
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

function SwipeCard({ item, index, onSwipe }: { item: any; index: number; onSwipe: () => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  
  const isTop = index === 0;

  return (
    <motion.div
      style={{ 
        x: isTop ? x : index * 16, 
        rotate: isTop ? rotate : index * 2, 
        opacity: isTop ? opacity : 1 - index * 0.2,
        zIndex: 10 - index,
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
        scale: 1 - index * 0.04,
        y: index * 6,
        opacity: 1 - index * 0.15,
      }}
      transition={{ 
        type: "spring", 
        stiffness: 260, 
        damping: 24,
        mass: 0.6
      }}
      exit={{ 
        x: x.get() < 0 ? -450 : 450, 
        opacity: 0, 
        scale: 0.8, 
        transition: { duration: 0.25, ease: "easeOut" } 
      }}
      className="absolute inset-0 w-full h-full p-1"
    >
      <Link href={`/casestudies/${item.slug}`} className="block h-full group pointer-events-auto">
        <Card className="h-full overflow-hidden p-0 shadow-2xl border-white/10 bg-[#161220] flex flex-col">
          <div className="relative aspect-[16/11] overflow-hidden shrink-0">
            <DemoImage 
              src={item.frontmatter.coverImage} 
              alt={item.frontmatter.title} 
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#161220] via-transparent to-transparent opacity-60" />
            <div className="absolute top-4 left-4">
              <Badge className="bg-orbit text-[#25110d] border-none font-black text-[9px] px-2 py-0.5">
                FEATURED
              </Badge>
            </div>
          </div>
          <div className="p-6 flex flex-col flex-grow">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-orbit">
                {item.frontmatter.impact || "Case Study"}
              </p>
              <span className="text-[10px] font-bold text-slate-500">{item.frontmatter.year || "2024"}</span>
            </div>
            <h3 className="text-2xl font-black text-white leading-tight group-hover:text-orbit transition-colors">
              {item.frontmatter.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 line-clamp-3">
              {item.frontmatter.summary}
            </p>
            <div className="mt-auto pt-6 flex flex-wrap gap-2">
              {(item.frontmatter.techStack || []).slice(0, 3).map((tech: string) => (
                <Badge key={tech} className="bg-white/5 border-white/10 text-[10px] font-bold text-slate-500">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
