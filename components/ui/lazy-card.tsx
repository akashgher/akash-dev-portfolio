"use client";

import React, { useState, useEffect, useRef } from "react";

interface LazyCardProps {
  children: React.ReactNode;
  skeleton: React.ReactNode;
  rootMargin?: string;
  threshold?: number | number[];
}

export function LazyCard({
  children,
  skeleton,
  rootMargin = "120px", // Preload slightly before appearing on screen
  threshold = 0.01,
}: LazyCardProps) {
  const [isIntersected, setIsIntersected] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If IntersectionObserver is not supported, just render the child
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsIntersected(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersected(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      observer.disconnect();
    };
  }, [rootMargin, threshold]);

  return (
    <div ref={ref} className="w-full h-full">
      {isIntersected ? children : skeleton}
    </div>
  );
}
