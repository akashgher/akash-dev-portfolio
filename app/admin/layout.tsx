import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { AdminMobileBottomNav } from "@/components/admin-mobile-bottom-nav";

const nav = [
  ["/admin", "Overview"],
  ["/admin/casestudies", "Case Studies"],
  ["/admin/projects", "Projects"],
  ["/admin/blogs", "Blogs"],
  ["/admin/writings", "Writings"],
  ["/admin/products", "Products"],
  ["/admin/leads", "Leads"],
  ["/admin/orders", "Orders"],
  ["/admin/site", "Site Administration"],
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-screen bg-[#05070d] text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-white/10 bg-black/45 p-6 backdrop-blur-2xl md:block">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border border-electric/30 bg-electric/10 text-sm font-black text-electric">SK</span>
          <span>
            <span className="block text-lg font-black text-white">SKY Admin</span>
            <span className="block text-xs text-slate-500">MDX + JSON control center</span>
          </span>
        </Link>

        <nav className="mt-10 space-y-2">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className="block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05] hover:text-electric">
              {label}
            </Link>
          ))}
        </nav>

        <Link
          href="/"
          className="mt-6 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-electric/40 hover:bg-electric/10 hover:text-electric"
        >
          <ArrowLeft size={15} />
          Back to Homepage
        </Link>

        <div className="absolute bottom-6 left-6 right-6 rounded-3xl border border-white/10 bg-white/[0.035] p-4 text-xs leading-5 text-slate-500">
          Content is stored in local files. Best for development and Git-based publishing.
        </div>
      </aside>

      <main className="md:pl-72">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05070d]/75 px-6 py-4 backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-electric/40 hover:bg-electric/10 hover:text-electric md:hidden"
                title="Back to Homepage"
              >
                <Home size={16} />
              </Link>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.32em] text-electric">Admin dashboard</p>
                <h2 className="mt-1 text-xl font-black text-white">File-based content manager</h2>
              </div>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-electric/40 hover:text-electric">
                Sign out
              </button>
            </form>
          </div>
        </header>

        <section className="p-6 pb-28">{children}</section>
      </main>
      <AdminMobileBottomNav />
    </div>
  );
}
