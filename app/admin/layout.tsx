import Link from "next/link";
import { ArrowLeft, Home, LayoutDashboard, FileText, FolderKanban, PenLine, Pencil, Package, Users, ShoppingCart, GraduationCap, BookOpen, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { AdminMobileBottomNav } from "@/components/admin-mobile-bottom-nav";

const navSections = [
  {
    label: "Content",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/casestudies", label: "Case Studies", icon: FileText },
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/blogs", label: "Blogs", icon: PenLine },
      { href: "/admin/writings", label: "Writings", icon: Pencil },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/leads", label: "Leads", icon: Users },
      { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    ],
  },
  {
    label: "Learning",
    items: [
      { href: "/admin/course-registrations", label: "Registrations", icon: GraduationCap },
      { href: "/admin/courses", label: "Courses", icon: BookOpen },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/site", label: "Site Config", icon: Settings },
    ],
  },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-screen admin-layout bg-slate-50 dark:bg-[#05070d] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* ── Desktop sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-slate-200 dark:border-white/10 bg-white/70 dark:bg-black/50 backdrop-blur-2xl md:flex">
        {/* Logo — fixed at top */}
        <div className="shrink-0 border-b border-slate-200/60 dark:border-white/[0.06] px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-cyan-200 dark:border-electric/30 bg-cyan-50/50 dark:bg-electric/10 text-xs font-black text-cyan-600 dark:text-electric">AK</span>
            <span>
              <span className="block text-base font-black leading-tight text-slate-900 dark:text-white">Akash Admin</span>
              <span className="block text-[10px] font-medium text-slate-500">Control Center</span>
            </span>
          </Link>
        </div>

        {/* Nav — scrollable */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.08) transparent" }}>
          {navSections.map((section) => (
            <div key={section.label} className="mb-4">
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-600">{section.label}</p>
              {section.items.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-slate-600 dark:text-slate-400 transition-all hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-cyan-600 dark:hover:text-electric"
                >
                  <Icon size={15} className="shrink-0 text-slate-400 dark:text-slate-600 transition-colors group-hover:text-cyan-600 dark:group-hover:text-electric" />
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom — fixed */}
        <div className="shrink-0 border-t border-slate-200/60 dark:border-white/[0.06] px-3 py-3 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 transition hover:border-cyan-500/30 dark:hover:border-electric/30 hover:bg-cyan-50/50 dark:hover:bg-electric/5 hover:text-cyan-600 dark:hover:text-electric"
          >
            <ArrowLeft size={13} />
            Back to Site
          </Link>
          <p className="px-1 text-[10px] leading-4 text-slate-500 dark:text-slate-600">
            Admin Panel &middot; {session.user.name || session.user.email}
          </p>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="md:pl-64">
        <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/75 dark:bg-[#05070d]/75 px-6 py-4 backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 transition hover:border-cyan-500/40 dark:hover:border-electric/40 hover:bg-cyan-50/50 dark:hover:bg-electric/10 hover:text-cyan-600 dark:hover:text-electric md:hidden"
                title="Back to Homepage"
              >
                <Home size={16} />
              </Link>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.32em] text-cyan-600 dark:text-electric">Admin dashboard</p>
                <h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">Platform Management</h2>
              </div>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:border-cyan-500/40 dark:hover:border-electric/40 hover:text-cyan-600 dark:hover:text-electric">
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
