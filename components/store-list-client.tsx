"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge, Card } from "./ui";
import { DemoImage } from "./media";
import { TopicBar } from "./topic-bar";
import { money, cn, isSlowNetwork } from "@/lib/utils";
import type { Product } from "@/lib/content";
import { LazyCard } from "@/components/ui/lazy-card";
import { StoreCardSkeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";

interface StoreListClientProps {
  products: Product[];
}

const PAGE_SIZE = 6;

export function StoreListClient({ products }: StoreListClientProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [isChangingPage, setIsChangingPage] = useState(false);
  
  const categories = useMemo(() => {
    return Array.from(new Set(products.flatMap((p) => p.category))).sort();
  }, [products]);

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
    if (isSlowNetwork()) {
      setIsChangingPage(true);
      const timer = setTimeout(() => setIsChangingPage(false), 350);
      return () => clearTimeout(timer);
    } else {
      setIsChangingPage(false);
    }
  }, [activeCategory]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (isSlowNetwork()) {
      setIsChangingPage(true);
      const timer = setTimeout(() => setIsChangingPage(false), 350);
      // Scroll smoothly to top of grid
      const element = document.getElementById("store-grid-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return () => clearTimeout(timer);
    } else {
      setIsChangingPage(false);
      const element = document.getElementById("store-grid-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter(p => p.category.includes(activeCategory));
  }, [products, activeCategory]);

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  return (
    <div id="store-grid-section" className="space-y-12">
      {/* Category Filter Bar - Using standard TopicBar with hidden arrows */}
      <TopicBar 
        topics={categories} 
        activeTopic={activeCategory} 
        onTopicChange={setActiveCategory} 
        className="mb-8"
        hideArrows={true}
      />

      {/* Product Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isChangingPage ? (
          Array.from({ length: Math.min(PAGE_SIZE, filteredProducts.length || 3) }).map((_, idx) => (
            <StoreCardSkeleton key={`skeleton-${idx}`} />
          ))
        ) : (
          paginatedProducts.map((product) => {
            const glassMask = {
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
            };
            return (
              <LazyCard key={product.slug} skeleton={<StoreCardSkeleton />}>
                <Link href={`/store/product/${product.slug}`} className="block h-full group">
                  <Card className="relative h-full min-h-[440px] overflow-hidden p-0 border border-white/10 bg-black transition-all duration-300 hover:-translate-y-1.5 hover:border-orbit/40 hover:shadow-glow">
                    {/* Full-bleed cover image */}
                    <div className="absolute inset-0 z-0">
                      <DemoImage 
                        src={product.previewImages?.[0]} 
                        alt={product.title} 
                        className="h-full w-full !rounded-none" 
                      />
                    </div>
                    
                    {/* Frosted glass overlay — bottom 45% text area */}
                    <div
                      className="absolute bottom-0 left-0 right-0 h-[45%] backdrop-blur-2xl bg-black/30 z-[2]"
                      style={glassMask}
                    />
                    {/* Extra bottom gradient for text readability */}
                    <div className="absolute bottom-0 left-0 right-0 h-[38%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />

                    {/* Category label */}
                    <div className="absolute top-4 left-4 z-20">
                      <Badge className="bg-orbit/80 text-[#25110d] border-none text-[9px] font-bold px-2.5 py-1 backdrop-blur-md">{product.category?.[0]}</Badge>
                    </div>

                    {/* Content pinned to bottom */}
                    <div className="relative h-full flex flex-col justify-end p-6 z-10 min-h-[440px]">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="text-xl font-black leading-tight text-white group-hover:text-orbit transition-colors drop-shadow-lg line-clamp-2">
                          {product.title}
                        </h2>
                        <ArrowUpRight className="shrink-0 text-slate-400 transition group-hover:text-orbit" />
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200/80 drop-shadow-md line-clamp-2">{product.shortDesc}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-4 relative z-20">
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-widest text-slate-400 drop-shadow-sm mb-0.5">Starting at</span>
                          <p className="text-2xl font-black text-orbit drop-shadow-lg">{money(product.priceCents, product.currency)}</p>
                        </div>
                        <Badge className="bg-white/[0.12] border-white/[0.15] text-[9px] font-semibold text-white/80 backdrop-blur-md uppercase tracking-widest px-2.5 py-1">
                          {product.difficulty || "Premium"}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                </Link>
              </LazyCard>
            );
          })
        )}
      </div>
      
      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={handlePageChange} 
      />

      {filteredProducts.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-slate-500">No products found in this category.</p>
        </div>
      )}
    </div>
  );
}

