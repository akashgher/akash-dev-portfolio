"use client";

import { useState } from "react";
import { money } from "@/lib/utils";
import { Download, Check } from "lucide-react";
import { ProductInteractiveActions } from "./product-interactive-actions";
import { Card } from "./ui";
import { Product } from "@/lib/content";
import { cn } from "@/lib/utils";

interface ProductPurchaseFlowProps {
  product: Product;
  children?: React.ReactNode;
}

export function ProductPurchaseFlow({ product, children }: ProductPurchaseFlowProps) {
  const hasTiers = product.licenseTiers && product.licenseTiers.length > 0;
  const [selectedTierName, setSelectedTierName] = useState<string | null>(
    hasTiers ? product.licenseTiers![0].name : null
  );

  const selectedTier = hasTiers
    ? product.licenseTiers!.find((t) => t.name === selectedTierName)
    : null;
    
  const currentPrice = selectedTier ? selectedTier.priceCents : product.priceCents;

  return (
    <>
      <div className="mt-9 rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
              {hasTiers ? "Selected License" : "Starting at"}
            </p>
            <p className="mt-2 text-4xl font-black text-orbit">
              {money(currentPrice, product.currency)}
            </p>
            {selectedTier && (
              <p className="text-xs font-bold text-slate-300 mt-1">
                {selectedTier.name} License
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ProductInteractiveActions product={product} selectedTier={selectedTierName} />
            <form action="/api/stripe/checkout" method="post">
              <input type="hidden" name="productSlug" value={product.slug} />
              {selectedTierName && (
                <input type="hidden" name="tierName" value={selectedTierName} />
              )}
              <button className="inline-flex items-center gap-2 rounded-full bg-orbit px-6 py-3 text-sm font-black text-[#25110d] transition hover:-translate-y-0.5 hover:bg-white">
                Buy now <Download size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {children}

      {hasTiers && (
        <Card className="mt-6">
          <h2 className="text-xl font-black text-white">Licensing tiers</h2>
          <div className="mt-5 space-y-3">
            {product.licenseTiers!.map((tier) => (
              <div
                key={tier.name}
                onClick={() => setSelectedTierName(tier.name)}
                className={cn(
                  "rounded-2xl border p-4 cursor-pointer transition-all",
                  selectedTierName === tier.name
                    ? "border-orbit bg-orbit/10"
                    : "border-white/10 bg-white/[0.06] hover:bg-white/10"
                )}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-5 w-5 shrink-0 rounded-full border grid place-items-center transition-colors",
                        selectedTierName === tier.name
                          ? "border-orbit bg-orbit/20 text-orbit"
                          : "border-slate-600 bg-black/50"
                      )}
                    >
                      {selectedTierName === tier.name && <Check size={12} />}
                    </div>
                    <p className="font-bold text-white">{tier.name}</p>
                  </div>
                  <p className="font-black text-orbit">
                    {money(tier.priceCents, product.currency)}
                  </p>
                </div>
                {tier.terms ? (
                  <p className="mt-2 text-sm leading-6 text-slate-200/70 pl-8">
                    {tier.terms}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
