"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge, Card } from "./ui";
import { DemoImage } from "./media";
import { TopicBar } from "./topic-bar";
import { money, cn } from "@/lib/utils";
import type { Product } from "@/lib/content";

interface StoreListClientProps {
  products: Product[];
}

export function StoreListClient({ products }: StoreListClientProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  
  const categories = useMemo(() => {
    return Array.from(new Set(products.flatMap((p) => p.category))).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter(p => p.category.includes(activeCategory));
  }, [products, activeCategory]);

  return (
    <div className="space-y-12">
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
        {filteredProducts.map((product) => (
          <Link key={product.slug} href={`/store/product/${product.slug}`}>
            <Card className="group h-full overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1.5 hover:border-orbit/40 hover:shadow-glow">
              <DemoImage 
                src={product.previewImages?.[0]} 
                alt={product.title} 
                label={product.category[0]} 
                className="aspect-video border-b border-white/10" 
              />
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-xl font-black leading-tight text-white group-hover:text-orbit group-hover:dark:text-orbit dark:text-white/90">
                    {product.title}
                  </h2>
                  <ArrowUpRight className="shrink-0 text-slate-500 transition group-hover:text-orbit" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-400 line-clamp-2">{product.shortDesc}</p>
                <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-5">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Starting at</span>
                    <p className="text-3xl font-black text-orbit">{money(product.priceCents, product.currency)}</p>
                  </div>
                  <Badge className="bg-orbit/10 text-orbit border-orbit/20 uppercase tracking-widest text-[10px] px-3 py-1">
                    {product.difficulty || "Premium"}
                  </Badge>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
      
      {filteredProducts.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-slate-500">No products found in this category.</p>
        </div>
      )}
    </div>
  );
}
