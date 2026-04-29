import { getOrders } from "@/lib/content";
import { money } from "@/lib/utils";

export default async function OrdersAdmin() {
  const orders = await getOrders();

  return (
    <div>
      <h1 className="text-3xl font-black">Orders</h1>
      <p className="mt-2 text-zinc-400">
        Demo checkout records are stored in <code>content/data/orders.json</code>. For production, Stripe should remain your source of truth.
      </p>
      <div className="mt-6 space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <b>{order.productTitle}</b>
                <p className="text-sm text-zinc-500">{order.email}</p>
                <p className="text-sm text-zinc-500">{order.stripeCheckoutSession || order.id}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-cyan-300">{money(order.totalCents, order.currency)}</p>
                <p className="text-sm text-zinc-500">{order.status}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
