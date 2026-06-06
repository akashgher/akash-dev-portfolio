"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LucideIcon } from "./media";
import type { SiteConfig } from "@/lib/content";

export function Hero({ hero }: { hero: SiteConfig["hero"] }) {
  return (
    <section className="relative site-container grid gap-10 px-6 py-20 md:grid-cols-[1.05fr_.95fr] md:py-12">
      <div className="relative z-10 min-w-0">
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-bold uppercase tracking-[0.4em] text-orbit"
        >
          {hero.eyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-5 max-w-5xl text-balance text-3xl sm:text-4xl font-black tracking-[-0.065em] text-white md:text-7xl break-words"
        >
          {hero.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="mt-6 max-w-2xl text-pretty text-base md:text-lg leading-7 md:leading-8 text-slate-200"
        >
          {hero.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="mt-9 flex flex-wrap gap-3"
        >
          <Link href={hero.primaryAction.href} className="inline-flex items-center gap-2 rounded-full bg-orbit px-5 py-3 text-sm font-black text-[#25110d] transition hover:-translate-y-0.5 hover:bg-white">
            {hero.primaryAction.label} <ArrowRight size={16} />
          </Link>
          <Link href={hero.secondaryAction.href} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white transition hover:border-laser/40 hover:text-laser">
            {hero.secondaryAction.label}
          </Link>
        </motion.div>

        <div className="mt-12 grid grid-cols-3 max-w-2xl gap-2 sm:gap-3">
          {hero.stats.map(([value, label]) => (
            <div key={label} className="rounded-2xl sm:rounded-3xl border border-white/10 bg-white/[0.045] p-3 sm:p-4 backdrop-blur">
              <p className="text-2xl sm:text-3xl font-black tracking-tight text-white">{value}</p>
              <p className="mt-1 text-[9px] sm:text-xs uppercase tracking-[0.2em] text-slate-400 line-clamp-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="relative h-auto min-h-[460px] md:min-h-[520px] rounded-[2.25rem] border border-white/10 bg-white/[0.04] p-3 shadow-glow backdrop-blur-xl hero-card-container"
      >
        <div className="soft-orb relative h-full overflow-hidden rounded-[1.8rem] border border-white/10 p-5 sm:p-6 hero-card-inner">
          <Image src={hero.image} alt="Hero background" priority fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover opacity-[0.38] hero-bg-image" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140f1d] via-[#140f1d]/50 to-[#140f1d]/10 hero-bg-gradient" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(255,190,61,0.24),transparent_30%),radial-gradient(circle_at_80%_25%,rgba(53,215,255,0.18),transparent_30%)] mix-blend-screen hero-bg-orbs" />
          <div className="absolute left-6 top-6 flex gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-laser/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-electric/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-orbit/80" />
          </div>

          <div className="absolute right-6 top-6 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[10px] font-semibold text-slate-100">
            PixiJS + motion ready
          </div>

          <div className="relative mt-16 grid gap-3.5 md:pb-28">
            {hero.features.map((feature) => (
              <Feature 
                key={feature.title} 
                icon={<LucideIcon name={feature.icon} size={18} />} 
                title={feature.title} 
                text={feature.text} 
              />
            ))}
          </div>

          <div className="absolute -bottom-16 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full border border-orbit/25 bg-orbit/10 blur-sm" />
          <div className="relative mt-6 md:absolute md:bottom-10 md:left-8 md:right-8 rounded-3xl border border-white/10 bg-black/30 p-5 backdrop-blur">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-orbit">{hero.focus.label}</p>
                <p className="mt-2 text-xl md:text-2xl font-black text-white">{hero.focus.text}</p>
              </div>
              <div className="hidden h-16 w-16 rounded-2xl border border-electric/30 bg-electric/10 sm:block" />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Feature({ icon, title, text }: { icon: any; title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black/20 p-5 backdrop-blur">
      <div className="flex items-center gap-3 text-orbit">
        {icon}
        <h3 className="font-bold text-white">{title}</h3>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-200/80">{text}</p>
    </div>
  );
}
