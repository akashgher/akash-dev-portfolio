"use client";

import { motion } from "framer-motion";
import { Badge, Card } from "@/components/ui";
import { DemoImage } from "@/components/media";
import type { LabExperiment } from "@/lib/content";

export function LabCard({ lab }: { lab: LabExperiment }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <Card className="group flex h-full flex-col overflow-hidden p-0 ring-1 ring-white/[0.03]">
        <div className="relative">
          <DemoImage
            src={lab.image}
            alt={lab.title}
            tone="cosmos"
            className="aspect-[16/10] border-b border-white/10"
            label={lab.focus}
          />
          {lab.status && (
            <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80 backdrop-blur-md">
              {lab.status}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap gap-2">
            {(lab.tags || []).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
          <h3 className="mt-4 text-2xl font-black tracking-tight text-white transition-colors group-hover:text-[#7fd4ff]">
            {lab.title}
          </h3>
          <p className="mt-3 text-pretty text-sm leading-6 text-slate-200/80">
            {lab.summary}
          </p>
          {lab.metrics && lab.metrics.length > 0 && (
            <div className="mt-auto grid grid-cols-3 gap-2 pt-5">
              {lab.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="min-w-0 rounded-xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-sm"
                >
                  <p className="break-words text-lg font-black leading-tight text-white">
                    {metric.value}
                  </p>
                  <p className="mt-1 break-words text-[9px] uppercase leading-4 tracking-[0.12em] text-slate-400">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
