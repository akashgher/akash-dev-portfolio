"use client";

import { useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export function SmoothScroll() {
  useEffect(() => {
    // Force a high-performance scroll environment
    document.documentElement.style.scrollBehavior = "auto";
    
    // Optimize for 120fps displays
    const optimizeForHighRefresh = () => {
      const container = document.querySelector(".snap-y");
      if (container) {
        (container as HTMLElement).style.willChange = "scroll-position";
        (container as HTMLElement).style.backfaceVisibility = "hidden";
        (container as HTMLElement).style.transform = "translateZ(0)";
      }
    };

    optimizeForHighRefresh();
    window.addEventListener("resize", optimizeForHighRefresh);
    return () => window.removeEventListener("resize", optimizeForHighRefresh);
  }, []);

  return null;
}
