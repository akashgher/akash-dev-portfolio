import { NextResponse } from "next/server";
import { appendOrder, getProductBySlug } from "@/lib/content";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const form = await req.formData();
  const productSlug = String(form.get("productSlug") || "");
  const tierName = form.get("tierName") as string | null;
  const product = await getProductBySlug(productSlug);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  let finalPrice = product.priceCents;
  let finalTitle = product.title;
  let finalStripePriceId = product.stripePriceId;

  if (tierName && product.licenseTiers) {
    const tier = product.licenseTiers.find((t) => t.name === tierName);
    if (tier) {
      finalPrice = tier.priceCents;
      finalTitle = `${product.title} - ${tier.name} License`;
      finalStripePriceId = tier.stripePriceId; // Will be undefined if inline creation should be used
    }
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const stripe = getStripe();

  if (!stripe) {
    await appendOrder({
      email: "demo-checkout@sky.local",
      productSlug: product.slug,
      productTitle: finalTitle,
      totalCents: finalPrice,
      currency: product.currency,
      status: "DEMO",
    });

    return NextResponse.redirect(`${origin}/store/success?demo=1&product=${product.slug}`);
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      finalStripePriceId
        ? { price: finalStripePriceId, quantity: 1 }
        : {
            price_data: {
              currency: product.currency,
              product_data: { name: finalTitle },
              unit_amount: finalPrice,
            },
            quantity: 1,
          },
    ],
    success_url: `${origin}/store/success?session_id={CHECKOUT_SESSION_ID}&product=${product.slug}`,
    cancel_url: `${origin}/store/product/${product.slug}`,
    metadata: {
      productSlug: product.slug,
      assetFileKey: product.assetFileKey,
    },
  });

  await appendOrder({
    email: "stripe-checkout@pending.local",
    productSlug: product.slug,
    productTitle: finalTitle,
    totalCents: finalPrice,
    currency: product.currency,
    stripeCheckoutSession: session.id,
    status: "PENDING",
  });

  return NextResponse.redirect(session.url || origin);
}
