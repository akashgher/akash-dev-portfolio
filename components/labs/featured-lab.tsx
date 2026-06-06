"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { DemoImage } from "@/components/media";
import type { LabExperiment } from "@/lib/content";

export function FeaturedLab({ lab }: { lab: LabExperiment }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
    >
      <Card className="labs-glow-card overflow-hidden p-0">
        <div className="grid gap-0 lg:grid-cols-[1.15fr_.85fr]">
          {/* Image */}
          <DemoImage
            src={lab.image}
            alt={lab.title}
            tone="cosmos"
            className="min-h-[380px] border-b border-white/10 lg:border-b-0 lg:border-r"
            label={lab.focus}
          />

          {/* Content */}
          <div className="flex flex-col justify-center p-8 lg:p-10">
            {/* Status */}
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-[color:var(--shell-accent)]">
              {lab.status || "Featured experiment"}
            </p>

            {/* Title */}
            <h3 className="mt-4 text-3xl font-black tracking-tight text-white lg:text-4xl">
              {lab.title}
            </h3>

            {/* Description */}
            <p className="mt-4 text-pretty text-base leading-7 text-slate-200/80">
              {lab.summary}
            </p>

            {/* Tags */}
            <div className="mt-6 flex flex-wrap gap-2">
              {(lab.tags || []).map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>

            {/* Metrics */}
            {lab.metrics && lab.metrics.length > 0 && (
              <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                {lab.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="min-w-0 rounded-2xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm"
                  >
                    <p className="text-2xl font-black leading-none text-white">
                      {metric.value}
                    </p>
                    <p className="mt-2 break-words text-[10px] uppercase leading-5 tracking-[0.16em] text-slate-400">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* CTA */}
            <div className="mt-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--shell-accent-soft)] px-5 py-2.5 text-sm font-bold text-[color:var(--shell-accent)] transition hover:bg-[color:var(--shell-accent)] hover:text-[color:var(--shell-accent-contrast)]">
                Launch Experiment <ArrowRight size={16} />
              </span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
