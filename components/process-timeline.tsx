"use client";

import { motion } from "framer-motion";
import { Lightbulb, PenTool, Code2, Rocket } from "lucide-react";
import { Card } from "@/components/ui";

const PROCESS_STEPS = [
  {
    title: "Discovery & Strategy",
    description: "We align on your vision, technical requirements, and business goals to chart the optimal path forward.",
    icon: Lightbulb,
    color: "text-laser",
    bg: "bg-laser/10",
  },
  {
    title: "Design & Prototyping",
    description: "Creating wireframes, visual language, and interactive prototypes to ensure the product feels right.",
    icon: PenTool,
    color: "text-orbit",
    bg: "bg-orbit/10",
  },
  {
    title: "Development & Engineering",
    description: "Writing clean, scalable code with modern frameworks to bring the designs to life flawlessly.",
    icon: Code2,
    color: "text-electric",
    bg: "bg-electric/10",
  },
  {
    title: "Launch & Scale",
    description: "Rigorous testing, deployment, and performance monitoring to ensure a smooth public release.",
    icon: Rocket,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  }
];

export function ProcessTimeline() {
  return (
    <div className="relative mt-12 grid gap-6 md:grid-cols-4">
      {/* Connecting Line for desktop */}
      <div className="absolute top-[3rem] left-0 right-0 hidden h-[2px] bg-white/5 md:block">
        <motion.div 
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="h-full w-full origin-left bg-gradient-to-r from-laser via-orbit to-emerald-400 opacity-50"
        />
      </div>

      {PROCESS_STEPS.map((step, index) => (
        <motion.div
          key={step.title}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: index * 0.15 }}
          className="relative flex flex-col gap-4"
        >
          <div className={`relative z-10 mx-auto flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${step.bg} ${step.color} ring-1 ring-white/10 md:mx-0 backdrop-blur-md`}>
            <step.icon size={24} />
          </div>
          <Card className="h-full bg-white/[0.02]">
            <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
            <p className="text-sm leading-relaxed text-slate-400">{step.description}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
