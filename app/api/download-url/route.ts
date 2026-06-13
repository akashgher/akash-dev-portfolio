import { NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/content";
import { getDownloadUrl } from "@/lib/supabase-storage";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const { sessionId, productSlug } = await req.json();
  const product = await getProductBySlug(String(productSlug || ""));

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({
      demo: true,
      message: "Stripe is not configured. Configure STRIPE_SECRET_KEY and verify checkout sessions before issuing downloads.",
      assetFileKey: product.assetFileKey,
    });
  }

  const session = await stripe.checkout.sessions.retrieve(String(sessionId || ""));
  if (session.payment_status !== "paid" || session.metadata?.productSlug !== product.slug) {
    return NextResponse.json({ error: "Payment required" }, { status: 402 });
  }

  return NextResponse.json({
    downloads: [
      {
        productSlug: product.slug,
        fileName: product.assetFileName,
        url: await getDownloadUrl(product.assetFileKey),
      },
    ],
  });
}
