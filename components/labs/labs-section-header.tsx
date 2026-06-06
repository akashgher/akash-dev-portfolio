"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui";
import { MotionDiv } from "@/components/motion-section";

export function LabsSectionHeader({
  eyebrow,
  eyebrowColor = "text-[#7fd4ff]",
  title,
  subtitle,
  linkHref,
  linkLabel,
}: {
  eyebrow: string;
  eyebrowColor?: string;
  title: string;
  subtitle?: string;
  linkHref?: string;
  linkLabel?: string;
}) {
  return (
    <MotionDiv className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <Eyebrow className={eyebrowColor}>{eyebrow}</Eyebrow>
        <h2 className="mt-4 max-w-4xl text-balance text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-200/80">
            {subtitle}
          </p>
        )}
      </div>
      {linkHref && linkLabel && (
        <Link
          href={linkHref}
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[color:var(--shell-accent)] transition hover:text-white"
        >
          {linkLabel} <ArrowRight size={16} />
        </Link>
      )}
    </MotionDiv>
  );
}
