"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { DemoImage } from "@/components/media";

export function GalleryLightbox({ images, projectTitle }: { images: string[], projectTitle?: string }) {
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
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        {images.map((img, i) => (
          <div 
            key={i} 
            className="group overflow-hidden rounded-xl border border-white/10 cursor-pointer relative"
            onClick={() => setSelectedIndex(i)}
          >
            <div className="absolute inset-0 bg-electric/20 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center backdrop-blur-sm">
               <span className="bg-white/90 text-slate-900 px-4 py-2 rounded-full text-[10px] font-mono font-bold tracking-[0.2em] uppercase border border-black/10 shadow-lg">Expand Image</span>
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
            className="gallery-lightbox-overlay fixed inset-0 z-[9999] flex flex-col bg-black overflow-hidden"
          >
            {/* Top Navigation Bar */}
            <div className="gallery-nav-bar absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/80 to-transparent z-[10000] flex items-center justify-between px-6 pointer-events-none">
              <div className="pointer-events-auto flex items-center gap-4">
                <span className="gallery-text-muted text-white/70 font-mono text-sm tracking-widest">{selectedIndex + 1} / {images.length}</span>
                <span className="gallery-text text-white font-medium">{projectTitle || "Project Snapshot"}</span>
              </div>
              <div className="pointer-events-auto">
                 <button 
                  className="gallery-close-btn p-3 text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md border border-white/10"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close"
                 >
                   <X size={24} className="gallery-text" />
                 </button>
              </div>
            </div>

            {/* Click areas for nav */}
            <div className="absolute inset-0 z-0" onClick={() => setSelectedIndex(null)} />
            {selectedIndex > 0 && (
              <div className="absolute left-0 top-0 bottom-0 w-1/4 z-[55] cursor-w-resize" onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex - 1); }} />
            )}
            {selectedIndex < images.length - 1 && (
              <div className="absolute right-0 top-0 bottom-0 w-1/4 z-[55] cursor-e-resize" onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex + 1); }} />
            )}

            {/* Main Image Viewer */}
            <motion.div 
              key={selectedIndex}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative flex-1 w-full h-full flex items-center justify-center p-4 sm:p-12 z-10 pointer-events-none"
            >
              <img 
                src={images[selectedIndex]} 
                alt={`Snapshot ${selectedIndex + 1}`} 
                className="max-w-full max-h-full object-contain pointer-events-auto drop-shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>

            {/* Previous/Next Arrows */}
            {selectedIndex > 0 && (
              <button 
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-[60] p-4 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-all"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex - 1); }}
              >
                <ChevronLeft size={36} className="gallery-text" />
              </button>
            )}
            {selectedIndex < images.length - 1 && (
              <button 
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-[60] p-4 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-all"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex(selectedIndex + 1); }}
              >
                <ChevronRight size={36} className="gallery-text" />
              </button>
            )}

            {/* Bottom Subtle Thumbnail Strip */}
            <div className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-[60] flex justify-center pointer-events-none px-4">
              <div className="gallery-thumb-strip pointer-events-auto flex gap-2 overflow-x-auto pb-2 scrollbar-none max-w-full bg-black/50 p-2 rounded-xl backdrop-blur-md border border-white/10">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => { e.stopPropagation(); setSelectedIndex(idx); }}
                    className={`relative h-12 w-16 sm:h-14 sm:w-20 shrink-0 overflow-hidden rounded-md transition-all duration-200 ${
                      selectedIndex === idx 
                        ? "outline outline-2 outline-white opacity-100" 
                        : "opacity-40 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
