import Link from "next/link";
import { getAllProducts } from "@/lib/content";
import { Card, Badge, Eyebrow } from "./ui";
import { DemoImage } from "./media";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { money } from "@/lib/utils";

export async function RecommendedProducts({ 
  currentSlug 
}: { 
  currentSlug: string;
}) {
  const allProducts = await getAllProducts();
  
  // Filter out the current product and take the first 3
  const recommendations = allProducts
    .filter(p => p.slug !== currentSlug)
    .slice(0, 3);

  if (recommendations.length === 0) return null;

  return (
    <section className="mt-24 border-t border-white/10 pt-16 no-print">
      <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <Eyebrow className="text-[#ffcf70]">More Assets</Eyebrow>
          <h2 className="text-3xl font-black text-white tracking-tight">Similar Products</h2>
        </div>
        <Link 
          href="/store" 
          className="group flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
        >
          Browse Store <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {recommendations.map((product) => (
          <Link 
            key={product.slug} 
            href={`/store/product/${product.slug}`}
            className="group block"
          >
            <Card className="h-full overflow-hidden p-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#ffcf70]/40 group-hover:shadow-[0_0_20px_rgba(255,207,112,0.1)]">
              <div className="aspect-square relative overflow-hidden bg-white/[0.04]">
                <DemoImage 
                  src={product.previewImages?.[0]} 
                  alt={product.title} 
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-2.5 right-2.5 z-10">
                  <Badge className="bg-white/10 backdrop-blur-md text-white border-white/10 px-2 py-0.5 text-xs font-bold">
                    {money(product.priceCents, product.currency)}
                  </Badge>
                </div>
              </div>
              <div className="p-3.5">
                <div className="flex flex-wrap gap-2 mb-2">
                  {product.category?.[0] && (
                    <Badge className="bg-[#ffcf70]/10 text-[#ffcf70] uppercase tracking-wider text-[9px] px-2 py-0">
                      {product.category[0]}
                    </Badge>
                  )}
                </div>
                <h3 className="text-sm font-bold text-white line-clamp-1 leading-tight group-hover:text-[#ffcf70] transition-colors">
                  {product.title}
                </h3>
                <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                    {product.version || "v1.0"}
                  </span>
                  <ArrowRight size={10} className="text-[#ffcf70] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
