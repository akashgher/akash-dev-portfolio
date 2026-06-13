import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAllProducts, writeProduct } from "@/lib/content";
import { money, slugify } from "@/lib/utils";

async function createProduct(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const title = String(formData.get("title") || "Untitled Asset");
  const slug = slugify(String(formData.get("slug") || title));
  const priceCents = Number(formData.get("priceCents") || 0);
  const categories = String(formData.get("category") || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const previewImages = String(formData.get("previewImages") || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  await writeProduct({
    id: slug,
    title,
    slug,
    shortDesc: String(formData.get("shortDesc") || ""),
    description: String(formData.get("description") || ""),
    category: categories,
    priceCents,
    currency: String(formData.get("currency") || "usd"),
    previewImages,
    previewVideo: String(formData.get("previewVideo") || ""),
    modelPreviewUrl: String(formData.get("modelPreviewUrl") || ""),
    licenseTiers: [
      {
        name: String(formData.get("licenseName") || "Standard"),
        priceCents,
        terms: String(formData.get("licenseTerms") || "Use in personal and commercial projects."),
      },
    ],
    assetFileKey: String(formData.get("assetFileKey") || `store-assets/${slug}.zip`),
    assetFileName: String(formData.get("assetFileName") || `${slug}.zip`),
    status: "active",
    stripePriceId: String(formData.get("stripePriceId") || ""),
  });

  redirect("/admin/products");
}

export default async function ProductsAdmin() {
  const products = await getAllProducts(true);

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <form action={createProduct} className="rounded-2xl border border-cyan-400/20 bg-zinc-950 p-6">
        <h1 className="text-2xl font-black">Create Product JSON</h1>
        <p className="mt-2 text-sm text-zinc-400">Writes to <code>content/products/[slug].json</code>.</p>

        <input name="title" placeholder="Title" required className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="slug" placeholder="optional-slug" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="shortDesc" placeholder="Short description" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <textarea name="description" placeholder="Full description" className="mt-4 min-h-28 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <input name="category" placeholder="Sprites, HTML5, Arcade" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
          <input name="priceCents" placeholder="1900" type="number" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
          <input name="currency" placeholder="usd" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
          <input name="stripePriceId" placeholder="optional Stripe price id" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        </div>

        <input name="previewImages" placeholder="/previews/a.jpg, /previews/b.jpg" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="previewVideo" placeholder="Preview video URL" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="modelPreviewUrl" placeholder="/models/preview.glb" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="assetFileKey" placeholder="Storage path: store-assets/product.zip" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="assetFileName" placeholder="download-name.zip" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="licenseName" placeholder="License tier name" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="licenseTerms" placeholder="License terms" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />

        <button className="mt-4 rounded-xl bg-cyan-300 px-5 py-3 font-bold text-black">Save product</button>
      </form>

      <div>
        <h2 className="text-2xl font-bold">Products</h2>
        <div className="mt-4 space-y-3">
          {products.map((product) => (
            <div key={product.slug} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <b>{product.title}</b>
                  <p className="text-sm text-zinc-500">content/products/{product.slug}.json</p>
                  <p className="mt-1 text-sm text-cyan-300">{money(product.priceCents, product.currency)}</p>
                </div>
                <Link href={`/store/product/${product.slug}`} className="text-sm text-cyan-300">View</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
