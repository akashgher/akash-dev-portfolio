"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "@/components/media";
import { cn } from "@/lib/utils";
import { techIcons, techOverrides, getSimpleIconUrl } from "@/lib/tech-data";

interface TechMarqueeProps {
  stack: [string, string][];
}

export function TechMarquee({ stack }: TechMarqueeProps) {
  // Split into two halves for dual-row scrolling
  const { topRow, bottomRow } = useMemo(() => {
    const list: string[] = [];
    stack.forEach(([_, techs]) => {
      list.push(...techs.split(",").map((s) => s.trim()));
    });
    const half = Math.ceil(list.length / 2);
    // Duplicate lists for seamless infinite loop
    return {
      topRow: [...list.slice(0, half), ...list.slice(0, half), ...list.slice(0, half)],
      bottomRow: [...list.slice(half), ...list.slice(half), ...list.slice(half)]
    };
  }, [stack]);

  return (
    <div className="relative flex w-full flex-col gap-6 overflow-hidden py-12">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute left-1/4 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-orbit/20 blur-[100px]" />
      <div className="pointer-events-none absolute right-1/4 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-electric/20 blur-[100px]" />

      {/* Gradient masks for smooth fading on edges */}
      <div className="absolute left-0 top-0 z-10 h-full w-32 bg-gradient-to-r from-[#161122] to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 z-10 h-full w-32 bg-gradient-to-l from-[#161122] to-transparent pointer-events-none" />

      {/* Top Row (Scrolls Left) */}
      <motion.div
        className="flex w-max shrink-0 gap-6"
        animate={{ x: ["0%", "-33.33%"] }}
        transition={{ duration: 40, ease: "linear", repeat: Infinity }}
      >
        {topRow.map((tech, i) => (
          <div
            key={`top-${tech}-${i}`}
            className="group flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] px-7 py-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] backdrop-blur-xl transition-all hover:bg-white/[0.05] hover:border-white/20 hover:shadow-glow"
          >
            <TechIcon name={tech} className="h-7 w-7 text-slate-300 transition-colors group-hover:text-white" />
            <span className="text-sm font-black tracking-wide text-white/90 group-hover:text-white">{tech}</span>
          </div>
        ))}
      </motion.div>

      {/* Bottom Row (Scrolls Right) */}
      <motion.div
        className="flex w-max shrink-0 gap-6"
        animate={{ x: ["-33.33%", "0%"] }}
        transition={{ duration: 45, ease: "linear", repeat: Infinity }}
      >
        {bottomRow.map((tech, i) => (
          <div
            key={`bottom-${tech}-${i}`}
            className="group flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] px-7 py-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] backdrop-blur-xl transition-all hover:bg-white/[0.05] hover:border-white/20 hover:shadow-glow"
          >
            <TechIcon name={tech} className="h-7 w-7 text-slate-300 transition-colors group-hover:text-white" />
            <span className="text-sm font-black tracking-wide text-white/90 group-hover:text-white">{tech}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// Copied from tech-orbit.tsx
function TechIcon({ name, className }: { name: string; className?: string }) {
  if (techOverrides[name]) {
    return (
      <img 
        src={techOverrides[name]} 
        alt={name} 
        className={cn("h-6 w-6 object-contain", className)} 
      />
    );
  }

  const slug = techIcons[name] || techIcons[Object.keys(techIcons).find(k => name.includes(k)) || ""] || null;

  if (slug) {
    return (
      <img 
        src={getSimpleIconUrl(slug)} 
        alt={name} 
        className={cn("h-6 w-6 object-contain", className)} 
      />
    );
  }

  const fallbackMap: Record<string, string> = {
    "VFX": "Sparkles",
    "Shaders": "Layers",
    "Asset stores": "ShoppingBag",
    "Admin workflows": "ShieldCheck",
    "Launch pages": "Rocket",
    "Content pipelines": "ListTree",
  };

  return <LucideIcon name={fallbackMap[name] || "Terminal"} className={cn("h-5 w-5 text-slate-400", className)} />;
}
