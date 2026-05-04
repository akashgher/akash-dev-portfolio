import Link from "next/link";
import { ArrowUpRight, ShieldCheck, ShoppingBag } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { StoreListClient } from "@/components/store-list-client";
import { getAllProducts, getSiteConfig } from "@/lib/content";
import { money } from "@/lib/utils";

export default async function StorePage() {
  const [products, siteConfig] = await Promise.all([getAllProducts(), getSiteConfig()]);
  const categories = Array.from(new Set(products.flatMap((product) => product.category))).sort();

  return (
    <SiteShell routeKey="store">
      <section className="site-container px-6 py-20 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div>
            <Eyebrow className="text-electric">store.sky.in</Eyebrow>
            <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Bright creator packs for HTML5 games, interactive websites, and playful UI systems.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
              Product catalog data lives in JSON files. Each item can define demo imagery, GLB paths, pricing, license tiers, compatible tools, and secure download keys.
            </p>
          </div>
          <Card>
            <div className="flex items-start gap-4">
              <div className="grid h-11 w-11 place-items-center rounded-2xl border border-orbit/20 bg-orbit/10 text-orbit">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Stripe and S3-ready</h2>
                <p className="mt-2 text-sm leading-6 text-slate-200/80">The demo checkout writes an order locally. Add your Stripe keys and S3 credentials to enable payment and signed download URLs.</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-12">
          <StoreListClient products={products} />
        </div>
      </section>
    </SiteShell>
  );
}
