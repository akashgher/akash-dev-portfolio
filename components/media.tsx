"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import type { LucideProps } from "lucide-react";
import { 
  Code2, 
  Gamepad2, 
  Sparkles, 
  HelpCircle,
  Library,
  BookOpen,
  PenLine,
  LayoutGrid,
  ShoppingBag,
  Atom,
  UserRound,
  Home,
  Check,
  Search,
  X,
  FileDown,
  Link2,
  Printer,
  ArrowRight,
  PenTool,
  Activity,
  Boxes,
  Compass,
  FlaskConical,
  Orbit,
  Palette,
  Rocket,
  Settings,
  Store,
  Telescope,
  Waves
} from "lucide-react";

export type IconName = string;

interface LucideIconProps extends LucideProps {
  name: string;
}

const iconMap: Record<string, any> = {
  Code2, Gamepad2, Sparkles, HelpCircle, Library, BookOpen, PenLine, 
  LayoutGrid, ShoppingBag, Atom, UserRound, Home, Check, Search, X, 
  FileDown, Link2, Printer, ArrowRight, PenTool, Activity, Boxes, 
  Compass, FlaskConical, Orbit, Palette, Rocket, Settings, Store, 
  Telescope, Waves
};

export function LucideIcon({ name, ...props }: LucideIconProps) {
  const Icon = iconMap[name] || HelpCircle;
  return <Icon {...props} />;
}

type DemoImageProps = HTMLAttributes<HTMLDivElement> & {
  src?: string;
  alt: string;
  label?: string;
  priority?: boolean;
  tone?: "default" | "cosmos" | "earth" | "paper" | "neon" | "custom";
};

const toneClassMap = {
  default: "bg-[radial-gradient(circle_at_25%_18%,rgba(255,190,61,0.20),transparent_30%),radial-gradient(circle_at_84%_22%,rgba(53,215,255,0.18),transparent_32%)] from-[#140f1d]/80 via-[#140f1d]/[0.18]",
  cosmos: "bg-[radial-gradient(circle_at_18%_22%,rgba(120,131,255,0.24),transparent_28%),radial-gradient(circle_at_84%_18%,rgba(53,215,255,0.16),transparent_32%),radial-gradient(circle_at_62%_78%,rgba(165,105,255,0.20),transparent_28%)] from-[#06081a]/85 via-[#101a39]/[0.24]",
  earth: "bg-[radial-gradient(circle_at_20%_20%,rgba(71,198,153,0.22),transparent_30%),radial-gradient(circle_at_80%_18%,rgba(69,168,232,0.18),transparent_30%),radial-gradient(circle_at_65%_78%,rgba(135,212,111,0.16),transparent_28%)] from-[#081919]/85 via-[#0c2636]/[0.24]",
  paper: "bg-[radial-gradient(circle_at_20%_20%,rgba(255,196,132,0.18),transparent_28%),radial-gradient(circle_at_84%_20%,rgba(255,231,194,0.16),transparent_32%)] from-[#1d1610]/80 via-[#231c16]/[0.22]",
  neon: "bg-[radial-gradient(circle_at_15%_15%,rgba(255,0,212,0.18),transparent_25%),radial-gradient(circle_at_85%_15%,rgba(0,255,255,0.16),transparent_25%),radial-gradient(circle_at_50%_80%,rgba(138,43,226,0.14),transparent_30%)] from-[#120024]/90 via-[#1a0033]/[0.26]",
  custom: "bg-[radial-gradient(circle_at_25%_18%,var(--shell-accent-soft),transparent_35%),radial-gradient(circle_at_84%_22%,var(--shell-accent-soft),transparent_32%)] from-[color:var(--shell-bg)]/80 via-[color:var(--shell-bg)]/[0.18]",
};

import Image from "next/image";

export function DemoImage({ src, alt, label, priority, tone = "default", className = "", ...props }: DemoImageProps) {
  return (
    <div className={cn("DemoImage relative overflow-hidden bg-black/20", className)} {...props}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      ) : null}
      <div className={cn("absolute inset-0 bg-gradient-to-t to-transparent", toneClassMap[tone])} />
      
      {/* Cinematic Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_30%,rgba(0,0,0,0.5)_100%)] pointer-events-none transition-opacity duration-500 group-hover:opacity-0" />

      {label ? (
        <span className="DemoImage-label absolute left-4 top-4 z-10 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur">
          {label}
        </span>
      ) : null}
    </div>
  );
}
