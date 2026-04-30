"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { DemoImage } from "@/components/media";

export function GalleryLightbox({ images }: { images: string[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowLeft") setSelectedIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      if (e.key === "ArrowRight") setSelectedIndex((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : prev));
    };

    if (selectedIndex !== null) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, images.length]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {images.map((img, i) => (
          <div 
            key={i} 
            className="group overflow-hidden rounded-2xl border border-white/10 cursor-pointer relative"
            onClick={() => setSelectedIndex(i)}
          >
            <div className="absolute inset-0 bg-electric/20 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center backdrop-blur-sm">
               <span className="bg-black/80 text-white px-4 py-2 rounded-full text-[10px] font-mono font-bold tracking-[0.2em] uppercase border border-white/20">Expand Image</span>
            </div>
            <DemoImage src={img} alt={`Gallery snapshot ${i + 1}`} className="aspect-video w-full transition-transform duration-700 group-hover:scale-105" />
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050810]/95 backdrop-blur-xl p-0 md:p-12"
          >
            {/* Click outside to close (behind image) */}
            <div className="absolute inset-0" onClick={() => setSelectedIndex(null)} />

            {/* Left Nav Click Area */}
            {selectedIndex > 0 && (
              <div 
                className="absolute left-0 top-0 bottom-0 w-1/6 sm:w-1/4 z-[55] cursor-w-resize"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex - 1); }}
              />
            )}

            {/* Right Nav Click Area */}
            {selectedIndex < images.length - 1 && (
              <div 
                className="absolute right-0 top-0 bottom-0 w-1/6 sm:w-1/4 z-[55] cursor-e-resize"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex + 1); }}
              />
            )}

            {/* Close Button */}
            <button 
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-[60] p-3 sm:p-4 rounded-full bg-white/10 text-white hover:bg-red-500 hover:text-white transition-colors border border-white/20 shadow-2xl backdrop-blur-md"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close"
            >
              <X size={24} />
            </button>

            {/* Previous Button */}
            {selectedIndex > 0 && (
              <button 
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-[60] p-3 sm:p-5 rounded-full bg-white/10 text-white hover:bg-white/30 transition-colors backdrop-blur-md border border-white/20 shadow-2xl"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex - 1); }}
                aria-label="Previous image"
              >
                <ChevronLeft size={28} className="sm:w-8 sm:h-8" />
              </button>
            )}

            {/* Next Button */}
            {selectedIndex < images.length - 1 && (
              <button 
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-[60] p-3 sm:p-5 rounded-full bg-white/10 text-white hover:bg-white/30 transition-colors backdrop-blur-md border border-white/20 shadow-2xl"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex + 1); }}
                aria-label="Next image"
              >
                <ChevronRight size={28} className="sm:w-8 sm:h-8" />
              </button>
            )}

            {/* Indicator */}
            <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 text-white/90 font-mono text-xs sm:text-sm tracking-[0.3em] z-[60] bg-black/60 px-5 py-2.5 rounded-full border border-white/20 shadow-xl backdrop-blur-md">
              {selectedIndex + 1} / {images.length}
            </div>

            <motion.div 
              key={selectedIndex}
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-6xl max-h-full flex items-center justify-center pointer-events-none p-4 sm:p-0"
            >
              <img 
                src={images[selectedIndex]} 
                alt={`Snapshot ${selectedIndex + 1}`} 
                className="max-w-full max-h-[85vh] sm:max-h-[90vh] object-contain rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.8)] ring-1 ring-white/20 pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
