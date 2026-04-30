import { Card } from "@/components/ui";
import { getAllMdx, getAllProducts, getLeads, getOrders } from "@/lib/content";

export default async function AdminPage() {
  const [products, leads, orders, casestudies, blogs, writings] = await Promise.all([
    getAllProducts(true),
    getLeads(),
    getOrders(),
    getAllMdx("casestudies", true),
    getAllMdx("blogs", true),
    getAllMdx("writings", true),
  ]);

  const stats = [
    ["Products", products.length, "JSON"],
    ["Leads", leads.length, "Local data"],
    ["Orders", orders.length, "Demo/Stripe"],
    ["Case Studies", casestudies.length, "MDX"],
    ["Blogs", blogs.length, "MDX"],
    ["Writings", writings.length, "MDX"],
  ];

  return (
    <div>
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.035] p-8">
        <p className="text-xs font-bold uppercase tracking-[0.32em] text-electric">Overview</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-white">Content operations without Prisma.</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-400">
          Projects, blogs, writings, services, testimonials, and store products are all backed by editable files in <code>content/</code>. This keeps the portfolio simple, portable, and easy to version in Git.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(([label, value, source]) => (
          <Card key={String(label)}>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{source}</p>
            <p className="mt-3 text-sm font-semibold text-slate-300">{label}</p>
            <p className="mt-2 text-4xl font-black text-electric">{value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-black text-white">Recommended workflow</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">Use the admin forms locally, review the generated MDX/JSON files, commit them to Git, and deploy. For a production runtime editor, connect Keystatic or TinaCMS.</p>
        </Card>
        <Card>
          <h2 className="text-xl font-black text-white">Production note</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">Serverless hosts usually do not persist disk writes. Keep file writes for local development, then use Git, email forms, Stripe records, or a hosted file CMS when deploying.</p>
        </Card>
      </div>
    </div>
  );
}
