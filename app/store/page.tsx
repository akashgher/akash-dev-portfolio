import Link from "next/link";
import { ArrowUpRight, ShieldCheck, ShoppingBag } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllProducts, getSiteConfig } from "@/lib/content";
import { money } from "@/lib/utils";

export default async function StorePage() {
  const [products, siteConfig] = await Promise.all([getAllProducts(), getSiteConfig()]);
  const categories = Array.from(new Set(products.flatMap((product) => product.category))).sort();

  return (
    <SiteShell routeKey="store">
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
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

        <div className="mt-10 flex flex-wrap gap-2">
          {categories.map((category) => <Badge key={category}>{category}</Badge>)}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <Link key={product.slug} href={`/store/product/${product.slug}`}>
              <Card className="group h-full overflow-hidden p-0">
                <DemoImage src={product.previewImages?.[0]} alt={product.title} label={product.category[0]} className="aspect-[4/3] border-b border-white/10" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-xl font-black text-white group-hover:text-electric">{product.title}</h2>
                    {siteConfig.icons.sections.enabled && siteConfig.icons.sections.storeCards ? (
                      <div className="grid h-10 w-10 place-items-center rounded-2xl border border-electric/25 bg-electric/10 text-electric">
                        <ShoppingBag size={17} />
                      </div>
                    ) : (
                      <ArrowUpRight className="text-slate-500 transition group-hover:text-electric" />
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-200/80">{product.shortDesc}</p>
                  <div className="mt-6 flex items-end justify-between gap-4">
                    <p className="text-2xl font-black text-orbit">{money(product.priceCents, product.currency)}</p>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{product.difficulty || "ready"}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
