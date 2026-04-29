"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

function useMagneticMotion() {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.35 });

  function onMouseMove(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * 0.32);
    rawY.set(offsetY * 0.32);
  }

  function onMouseLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return { x, y, onMouseMove, onMouseLeave };
}

export function MagneticIconButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  const magnetic = useMagneticMotion();

  return (
    <motion.button
      type="button"
      style={{ x: magnetic.x, y: magnetic.y }}
      whileTap={{ scale: 0.9 }}
      onMouseMove={magnetic.onMouseMove}
      onMouseLeave={magnetic.onMouseLeave}
      className={cn("site-action-btn", className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function MagneticIconLink({
  href,
  children,
  className = "",
  ariaLabel,
  title,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel: string;
  title?: string;
}) {
  const magnetic = useMagneticMotion();

  return (
    <Link href={href} aria-label={ariaLabel} title={title || ariaLabel} className="inline-grid place-items-center">
      <motion.span
        style={{ x: magnetic.x, y: magnetic.y }}
        whileTap={{ scale: 0.9 }}
        onMouseMove={magnetic.onMouseMove}
        onMouseLeave={magnetic.onMouseLeave}
        className={cn("site-action-btn", className)}
      >
        {children}
      </motion.span>
    </Link>
  );
}
