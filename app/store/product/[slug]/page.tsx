import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Box, Check, Download, FileArchive } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllProducts, getProductBySlug } from "@/lib/content";
import { money } from "@/lib/utils";
import { RecommendedProducts } from "@/components/recommended-products";
import { ProductInteractiveActions } from "@/components/product-interactive-actions";

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "active") notFound();

  return (
    <SiteShell routeKey="store">
      <div className="site-container px-6 pt-20">
        <Link
          href="/store"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 backdrop-blur transition hover:border-[#ffcf70]/40 hover:bg-[#ffcf70]/10 hover:text-[#ffcf70] no-print"
        >
          <ArrowLeft size={14} />
          Back to Store
        </Link>
      </div>
      <section className="site-container grid gap-10 px-6 py-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <div className="overflow-hidden rounded-[2.25rem] border border-white/10 shadow-glow">
            <DemoImage src={product.previewImages?.[0]} alt={product.title} tone="default" label={product.category[0]} className="min-h-[500px]" />
            <div className="border-t border-white/10 bg-white/[0.04] p-6 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <Badge>{product.modelPreviewUrl ? "GLB preview path" : "Demo image preview"}</Badge>
                <Badge>{product.version || "v1.0"}</Badge>
              </div>
              <div className="mt-6">
                <Box className="text-orbit" size={42} />
                <h2 className="mt-5 max-w-xl text-4xl font-black tracking-tight text-white">{product.headline || product.title}</h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-slate-200/75">Use this image slot as a quick storefront preview, or connect React Three Fiber and load <code>{product.modelPreviewUrl || "modelPreviewUrl"}</code> from this product JSON.</p>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Mini label="Version" value={product.version || "1.0"} />
                <Mini label="Format" value={product.assetFileName || "ZIP"} />
                <Mini label="Level" value={product.difficulty || "Production"} />
              </div>
            </div>
          </div>
        </div>

        <div>
          <Eyebrow className="text-laser">Store asset</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-6xl">{product.title}</h1>
          <p className="mt-6 text-pretty text-lg leading-8 text-slate-200/80">{product.description}</p>

          <div className="mt-7 flex flex-wrap gap-2">
            {product.category.map((category) => <Badge key={category}>{category}</Badge>)}
          </div>

          <div className="mt-9 rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Starting at</p>
                <p className="mt-2 text-4xl font-black text-orbit">{money(product.priceCents, product.currency)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ProductInteractiveActions product={product} />
                <form action="/api/stripe/checkout" method="post">
                  <input type="hidden" name="productSlug" value={product.slug} />
                  <button className="inline-flex items-center gap-2 rounded-full bg-orbit px-6 py-3 text-sm font-black text-[#25110d] transition hover:-translate-y-0.5 hover:bg-white">
                    Buy now <Download size={16} />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {product.previewImages?.length > 1 ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {product.previewImages.slice(1, 3).map((image, index) => (
                <DemoImage key={image} src={image} alt={`${product.title} preview ${index + 2}`} className="h-44 rounded-3xl border border-white/10" />
              ))}
            </div>
          ) : null}

          {product.features?.length ? (
            <Card className="mt-6">
              <h2 className="text-xl font-black text-white">What you get</h2>
              <div className="mt-5 grid gap-3">
                {product.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3 text-sm leading-6 text-slate-200/80">
                    <Check className="mt-1 text-orbit" size={16} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <Card className="mt-6">
            <h2 className="text-xl font-black text-white">Licensing tiers</h2>
            <div className="mt-5 space-y-3">
              {product.licenseTiers.map((tier) => (
                <div key={tier.name} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-bold text-white">{tier.name}</p>
                    <p className="font-black text-orbit">{money(tier.priceCents, product.currency)}</p>
                  </div>
                  {tier.terms ? <p className="mt-2 text-sm leading-6 text-slate-200/70">{tier.terms}</p> : null}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="site-container grid gap-5 px-6 pb-24 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3">
            <FileArchive className="text-laser" />
            <h2 className="text-xl font-black text-white">Files included</h2>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {(product.filesIncluded || [product.assetFileName || product.assetFileKey]).map((file) => <Badge key={file}>{file}</Badge>)}
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-black text-white">Compatibility</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {(product.compatibleWith || ["Unity", "Unreal", "Blender"]).map((tool) => <Badge key={tool}>{tool}</Badge>)}
          </div>
        </Card>
      </section>

      <section className="site-container px-6 py-20 md:py-24">
        <RecommendedProducts currentSlug={slug} />
      </section>
    </SiteShell>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <p className="mt-2 font-black text-white">{value}</p>
    </div>
  );
}
