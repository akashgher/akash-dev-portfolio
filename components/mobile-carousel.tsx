"use client";

import { useEffect, useState } from "react";
import { StackedDeck } from "./stacked-deck";

interface MobileCarouselProps {
  items: any[];
  type: "works" | "services" | "products" | "notes";
  height?: string;
  maxWidth?: string;
  className?: string;
}

export function MobileCarousel(props: MobileCarouselProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div 
        className="w-full flex items-center justify-center opacity-0" 
        style={{ height: props.height || "480px" }}
      />
    );
  }

  return <StackedDeck {...props} />;
}
