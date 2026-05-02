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

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Link key={product.slug} href={`/store/product/${product.slug}`}>
              <Card className="group h-full overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1.5 hover:border-orbit/40 hover:shadow-glow">
                <DemoImage src={product.previewImages?.[0]} alt={product.title} label={product.category[0]} className="aspect-video border-b border-white/10" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-xl font-black leading-tight text-white group-hover:text-orbit">{product.title}</h2>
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
      </section>
    </SiteShell>
  );
}
