"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Code2, Gamepad2, Sparkles } from "lucide-react";

const heroImage = "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80";

const stats = [
  ["5+", "Years Experience"],
  ["50+", "Live Projects"],
  ["99.9%", "Client Satisfaction"],
];

export function Hero() {
  return (
    <section className="relative site-container grid gap-10 px-6 py-20 md:grid-cols-[1.05fr_.95fr] md:py-28">
      <div className="relative z-10">
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-bold uppercase tracking-[0.4em] text-orbit"
        >
          HTML5 Games / PixiJS / Creative Frontend
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-5 max-w-5xl text-balance text-5xl font-black tracking-[-0.065em] text-white md:text-7xl"
        >
          I build high-performance web apps and immersive HTML5 games that captivate players.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-slate-200"
        >
          Full-stack developer specializing in React, PixiJS, and WebGL. I focus on creating smooth 60 FPS interactive experiences, modular game systems, and robust frontend architectures for modern browsers.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="mt-9 flex flex-wrap gap-3"
        >
          <Link href="/casestudies" className="inline-flex items-center gap-2 rounded-full bg-orbit px-5 py-3 text-sm font-black text-[#25110d] transition hover:-translate-y-0.5 hover:bg-white">
            Explore case studies <ArrowRight size={16} />
          </Link>
          <Link href="/studio" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white transition hover:border-laser/40 hover:text-laser">
            Hire the studio
          </Link>
        </motion.div>

        <div className="mt-12 grid max-w-2xl gap-3 sm:grid-cols-3">
          {stats.map(([value, label]) => (
            <div key={label} className="rounded-3xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur">
              <p className="text-3xl font-black tracking-tight text-white">{value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="relative min-h-[520px] rounded-[2.25rem] border border-white/10 bg-white/[0.04] p-3 shadow-glow backdrop-blur-xl"
      >
        <div className="soft-orb relative h-full overflow-hidden rounded-[1.8rem] border border-white/10 p-6">
          <img src={heroImage} alt="Colorful arcade game setup" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-[0.38]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140f1d] via-[#140f1d]/50 to-[#140f1d]/10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(255,190,61,0.24),transparent_30%),radial-gradient(circle_at_80%_25%,rgba(53,215,255,0.18),transparent_30%)] mix-blend-screen" />
          <div className="absolute left-8 top-8 flex gap-2">
            <span className="h-3 w-3 rounded-full bg-laser/80" />
            <span className="h-3 w-3 rounded-full bg-electric/80" />
            <span className="h-3 w-3 rounded-full bg-orbit/80" />
          </div>

          <div className="absolute right-6 top-8 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs font-semibold text-slate-100">
            PixiJS + motion ready
          </div>

          <div className="relative mt-20 grid gap-4">
            <Feature icon={<Code2 size={18} />} title="Scalable Web Architecture" text="Building robust, maintainable frontend systems using Next.js, TypeScript, and modern state management." />
            <Feature icon={<Gamepad2 size={18} />} title="HTML5 Game Development" text="Specialized in PixiJS and Phaser for cross-platform browser games with smooth 60fps performance." />
            <Feature icon={<Sparkles size={18} />} title="Interactive UI/UX" text="Creating high-fidelity interfaces with Framer Motion and GSAP for a premium user experience." />
          </div>

          <div className="absolute -bottom-16 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full border border-orbit/25 bg-orbit/10 blur-sm" />
          <div className="absolute bottom-10 left-8 right-8 rounded-3xl border border-white/10 bg-black/30 p-5 backdrop-blur">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-orbit">current focus</p>
                <p className="mt-2 text-2xl font-black text-white">HTML5 mini-games and juicy UI systems</p>
              </div>
              <div className="hidden h-16 w-16 rounded-2xl border border-electric/30 bg-electric/10 sm:block" />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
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
