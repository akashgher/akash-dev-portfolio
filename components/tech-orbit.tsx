"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LucideIcon } from "@/components/media";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { techDetails, techIcons, techOverrides } from "@/lib/tech-data";

interface TechOrbitProps {
  stack: [string, string][];
}

interface TechItem {
  name: string;
  category: string;
  color: string;
  radius: number;
  speed: number;
  initialAngle: number;
}

import Link from "next/link";

export function TechOrbit({ stack }: TechOrbitProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);

  // Mobile layout state
  const [selectedCategory, setSelectedCategory] = useState("Web Development");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  React.useEffect(() => {
    setIsMounted(true);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = windowWidth < 768;
  const scale = isMobile ? 0.45 : 1;

  const categories = useMemo(() => [
    { name: "Game Development", label: "Game Dev", color: "#ff6b7a" },
    { name: "Web Development", label: "Web Dev", color: "#35d7ff" },
    { name: "Cross-Platform", label: "Cross-Platform", color: "#f18fff" },
    { name: "Design & Tools", label: "Design", color: "#ffbe3d" }
  ], []);

  const activeTechs = useMemo(() => {
    const entry = stack.find(([label]) => label === selectedCategory);
    if (!entry) return [];
    return entry[1].split(",").map((s) => s.trim());
  }, [stack, selectedCategory]);

  React.useEffect(() => {
    if (activeTechs.length > 0) {
      setSelectedTech(activeTechs[0]);
    }
  }, [activeTechs]);

  const items = useMemo(() => {
    const categoriesMap: Record<string, { color: string; radius: number; speed: number }> = {
      "Game Development": { color: "#ff6b7a", radius: 100 * scale, speed: 0.25 },
      "Web Development": { color: "#35d7ff", radius: 180 * scale, speed: 0.18 },
      "Cross-Platform": { color: "#f18fff", radius: 260 * scale, speed: 0.12 },
      "Design & Tools": { color: "#ffbe3d", radius: 340 * scale, speed: 0.08 },
    };

    const techItems: TechItem[] = [];

    stack.forEach(([label, text]) => {
      const cat = categoriesMap[label] || { color: "#fff", radius: 100, speed: 0.1 };
      const names = text.split(",").map((s) => s.trim());

      names.forEach((name, i) => {
        techItems.push({
          name,
          category: label,
          color: cat.color,
          radius: cat.radius,
          speed: cat.speed,
          initialAngle: (i / names.length) * 360,
        });
      });
    });

    return techItems;
  }, [stack, scale]);

  if (!isMounted) {
    return <div className="h-[500px] md:h-[740px] w-full rounded-[2.5rem] bg-[#161122]/40" />;
  }

  // Optimized Touch-Friendly Mobile Portrait View
  if (isMobile) {
    const currentCategoryInfo = categories.find(c => c.name === selectedCategory) || categories[0];
    const techSlug = selectedTech ? selectedTech.toLowerCase().replace(/[^a-z0-9]/g, "") : "";

    return (
      <div className="relative flex flex-col w-full overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#161122]/40 shadow-2xl backdrop-blur-xl p-6 min-h-[580px]">
        {/* Mobile Header */}
        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <div>
            <h3 className="text-xl font-black tracking-tight text-white">Technical Ecosystem</h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">Interactive Core Stack</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-electric animate-pulse" />
            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">{items.length} Techs</span>
          </div>
        </div>

        {/* Category Scroll Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mask-fade-edges scrollbar-none snap-x snap-mandatory flex-shrink-0">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={cn(
                  "snap-start flex-shrink-0 flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all duration-300 active:scale-95",
                  isActive 
                    ? "bg-white/10 border-white/20 text-white shadow-glow"
                    : "bg-white/5 border-white/5 text-slate-400 hover:text-slate-200"
                )}
                style={isActive ? { borderColor: `${cat.color}35`, boxShadow: `0 0 12px ${cat.color}15` } : {}}
              >
                <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: cat.color }} />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Tech Grid */}
        <div className="grid grid-cols-3 gap-2.5 my-4 overflow-y-auto max-h-[220px] pr-1 scrollbar-none flex-grow">
          {activeTechs.map((tech) => {
            const isCurrent = selectedTech === tech;
            const techColor = currentCategoryInfo.color;
            return (
              <button
                key={tech}
                onClick={() => setSelectedTech(tech)}
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-2xl border bg-black/35 p-3.5 text-center transition-all duration-300 active:scale-90",
                  isCurrent
                    ? "border-white/30 bg-white/10"
                    : "border-white/5 hover:border-white/15"
                )}
                style={isCurrent ? { borderColor: `${techColor}60`, boxShadow: `0 0 10px ${techColor}25` } : {}}
              >
                <div className="mb-2 transition-transform duration-300 hover:scale-110">
                  <TechIcon name={tech} className="h-6 w-6 text-slate-300" />
                </div>
                <span className="text-[10px] font-black tracking-tight text-white truncate w-full">{tech}</span>
                
                {/* Active Indicator Bar */}
                {isCurrent && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="absolute bottom-1 h-0.5 w-6 rounded-full" 
                    style={{ backgroundColor: techColor }} 
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Details Card */}
        <div className="mt-auto flex-shrink-0">
          <AnimatePresence mode="wait">
            {selectedTech && (
              <motion.div
                key={selectedTech}
                initial={{ opacity: 0, y: 15, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="relative rounded-2xl border border-white/10 bg-black/40 p-4 shadow-xl backdrop-blur-md overflow-hidden"
              >
                {/* Subtle Decorative Glow Background */}
                <div 
                  className="absolute -right-10 -bottom-10 h-24 w-24 rounded-full blur-2xl opacity-20 pointer-events-none"
                  style={{ backgroundColor: currentCategoryInfo.color }}
                />

                <div className="flex items-center gap-3 border-b border-white/10 pb-2.5 mb-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                    <TechIcon name={selectedTech} className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-white">{selectedTech}</span>
                    <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: currentCategoryInfo.color }}>
                      {selectedCategory}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-slate-300 min-h-[44px]">
                  {techDetails[selectedTech] || "Expert proficiency in this technology and its modern development ecosystem."}
                </p>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Skill Level: Advanced</span>
                  <Link 
                    href={`/tags/${techSlug}`} 
                    className="inline-flex items-center gap-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 text-[9px] font-black text-white uppercase tracking-wider transition active:scale-95"
                  >
                    View Projects <ArrowRight size={10} />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[500px] md:h-[740px] w-full items-center justify-center overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#161122]/40 shadow-2xl backdrop-blur-xl">
      {/* Background Orbits */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
        <div style={{ height: 200 * scale, width: 200 * scale }} className="rounded-full border border-laser/40" />
        <div style={{ height: 360 * scale, width: 360 * scale }} className="absolute rounded-full border border-electric/30" />
        <div style={{ height: 520 * scale, width: 520 * scale }} className="absolute rounded-full border border-pink-400/20" />
        <div style={{ height: 680 * scale, width: 680 * scale }} className="absolute rounded-full border border-orbit/10" />
      </div>

      {/* Central Hub */}
      <div className="relative z-20 flex flex-col items-center">
        <motion.div 
          animate={{ 
            boxShadow: ["0 0 20px rgba(53,215,255,0.2)", "0 0 40px rgba(53,215,255,0.4)", "0 0 20px rgba(53,215,255,0.2)"] 
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-white/5 p-5 backdrop-blur-2xl border border-white/10"
        >
          <LucideIcon name="Cpu" className="h-10 w-10 text-white" />
        </motion.div>
        <div className="mt-5 text-center">
          <h3 className="text-2xl font-black tracking-tight text-white">Interactive Stack</h3>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">4 Core Ecosystems</p>
        </div>
      </div>

      {/* Interactive Items */}
      <div className="absolute inset-0 z-10">
        {items.map((item) => (
          <OrbitingBadge 
            key={`${item.category}-${item.name}`} 
            item={item} 
            isDimmed={!!hoveredCategory && hoveredCategory !== item.category}
            onHoverStart={() => setHoveredCategory(item.category)}
            onHoverEnd={() => setHoveredCategory(null)}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-wrap justify-center gap-x-8 gap-y-4 rounded-full border border-white/5 bg-black/20 px-8 py-4 backdrop-blur-md">
        {Object.entries({ 
          "Game Development": "text-laser", 
          "Web Development": "text-electric", 
          "Cross-Platform": "text-pink-400",
          "Design & Tools": "text-orbit" 
        }).map(([label, colorClass]) => (
          <div 
            key={label} 
            className={cn(
              "flex items-center gap-2 transition-opacity",
              hoveredCategory && hoveredCategory !== label ? "opacity-30" : "opacity-100"
            )}
          >
            <div className={cn("h-2 w-2 rounded-full bg-current", colorClass)} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TechIcon({ name, className }: { name: string; className?: string }) {
  if (techOverrides[name]) {
    return (
      <img 
        src={techOverrides[name]} 
        alt={name} 
        className={cn("h-6 w-6 object-contain transition-transform duration-500 group-hover:scale-110", className)} 
      />
    );
  }

  const slug = techIcons[name] || techIcons[Object.keys(techIcons).find(k => name.includes(k)) || ""] || null;

  if (slug) {
    return (
      <img 
        src={`https://cdn.simpleicons.org/${slug}`} 
        alt={name} 
        className={cn("h-6 w-6 object-contain transition-transform duration-500 group-hover:scale-110", className)} 
      />
    );
  }

  // Fallback map for items without a specific logo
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

function OrbitingBadge({ 
  item, 
  isDimmed, 
  onHoverStart, 
  onHoverEnd 
}: { 
  item: TechItem; 
  isDimmed: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const slug = item.name.toLowerCase().replace(/[^a-z0-9]/g, "");

  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      initial={{ rotate: item.initialAngle }}
      animate={{
        rotate: [item.initialAngle, item.initialAngle + 360],
      }}
      transition={{
        duration: 40 / item.speed,
        repeat: Infinity,
        ease: "linear",
      }}
      style={{
        width: item.radius * 2,
        height: item.radius * 2,
        x: "-50%",
        y: "-50%",
      }}
    >
      <motion.div
        className="absolute left-full top-1/2"
        style={{ x: "-50%", y: "-50%" }}
        onHoverStart={() => {
          setIsHovered(true);
          onHoverStart();
        }}
        onHoverEnd={() => {
          setIsHovered(false);
          onHoverEnd();
        }}
      >
        <Link href={`/tags/${slug}`} className="block">
          <motion.div
            animate={{
              rotate: [-(item.initialAngle), -(item.initialAngle + 360)],
              scale: isDimmed ? 0.8 : 1,
              opacity: isDimmed ? 0.4 : 1,
            }}
            transition={{
              rotate: {
                duration: 40 / item.speed,
                repeat: Infinity,
                ease: "linear",
              },
              scale: { duration: 0.3 },
              opacity: { duration: 0.3 },
            }}
            whileHover={{ scale: 1.2, zIndex: 100 }}
            className={cn(
              "group relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/40 backdrop-blur-md transition-colors duration-300",
              isHovered && "border-white/40 bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            )}
          >
            <TechIcon 
              name={item.name} 
              className={cn(
                "transition-colors duration-300",
                isHovered ? "text-white" : "text-slate-400"
              )} 
            />
            
            {/* Hover Card */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 10, x: "-50%", scale: 0.9 }}
                  animate={{ opacity: 1, y: -90, x: "-50%", scale: 1 }}
                  exit={{ opacity: 0, y: 10, x: "-50%", scale: 0.9 }}
                  className="absolute left-1/2 w-48 rounded-xl border border-white/15 bg-[#1a1327]/95 p-4 shadow-2xl backdrop-blur-xl pointer-events-none"
                >
                  <div className="flex items-center gap-3 border-b border-white/10 pb-2 mb-2">
                    <TechIcon name={item.name} className="h-4 w-4" />
                    <span className="text-[11px] font-black uppercase tracking-widest text-white">{item.name}</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-slate-300">
                    {techDetails[item.name] || "Expert proficiency in this technology and its modern ecosystem."}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[8px] font-bold uppercase tracking-tighter text-slate-500">{item.category}</span>
                    <span className="text-[8px] font-black uppercase text-electric">View Projects →</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Subtle Glow */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute inset-0 -z-10 rounded-full blur-md"
                  style={{ backgroundColor: item.color, opacity: 0.3 }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
