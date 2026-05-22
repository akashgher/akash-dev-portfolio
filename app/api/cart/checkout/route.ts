import { NextResponse } from "next/server";
import { appendOrder, getProductBySlug } from "@/lib/content";

export async function POST(req: Request) {
  try {
    const { items, email } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "No items in cart" }, { status: 400 });
    }

    const completedOrders = [];
    const resolvedEmail = email || "demo-cart-checkout@sky.local";

    for (const item of items) {
      // Look up product to verify price and metadata
      const product = await getProductBySlug(item.slug);
      if (product) {
        const order = await appendOrder({
          email: resolvedEmail,
          productSlug: product.slug,
          productTitle: product.title,
          totalCents: product.priceCents,
          currency: product.currency,
          status: "DEMO",
        });
        completedOrders.push(order);
      } else {
        // Fallback for custom or missing products
        const order = await appendOrder({
          email: resolvedEmail,
          productSlug: item.slug || "custom-asset",
          productTitle: item.title || "Custom Asset",
          totalCents: item.priceCents || 0,
          currency: item.currency || "usd",
          status: "DEMO",
        });
        completedOrders.push(order);
      }
    }

    return NextResponse.json({
      success: true,
      orders: completedOrders,
    });
  } catch (error: any) {
    console.error("Cart multi-item checkout failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process checkout" },
      { status: 500 }
    );
  }
}
