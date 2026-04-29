import Link from "next/link";
import { CheckCircle2, Download } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Card, Eyebrow } from "@/components/ui";

export default async function StoreSuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : undefined;
  const product = typeof params.product === "string" ? params.product : undefined;
  const demo = params.demo === "1";

  return (
    <SiteShell routeKey="store">
      <section className="mx-auto max-w-3xl px-6 py-20 md:py-24">
        <Card className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl border border-electric/20 bg-electric/10 text-electric">
            <CheckCircle2 size={32} />
          </div>
          <Eyebrow className="mt-8 justify-center text-laser">Checkout</Eyebrow>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">{demo ? "Demo checkout complete" : "Payment received"}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-7 text-slate-400">
            {demo
              ? "Stripe is not configured, so this route completed in demo mode and created a local order record. Add STRIPE_SECRET_KEY to enable real checkout."
              : "Use your Stripe webhook to verify the session, then generate a secure signed download URL for the purchased asset."}
          </p>
          {product ? <p className="mt-5 text-sm text-slate-500">Product: <code>{product}</code></p> : null}
          {sessionId ? <p className="mt-2 text-sm text-slate-500">Stripe session: <code>{sessionId}</code></p> : null}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/store" className="rounded-full bg-electric px-5 py-3 text-sm font-black text-black transition hover:bg-white">
              Back to store
            </Link>
            <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-bold text-white transition hover:border-electric/40 hover:text-electric">
              View orders <Download size={16} />
            </Link>
          </div>
        </Card>
      </section>
    </SiteShell>
  );
}
