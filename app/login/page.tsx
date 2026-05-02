import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { signIn } from "@/auth";
import { Input } from "@/components/ui";

export default function LoginPage() {
  return (
    <main className="site-bg flex min-h-screen items-center justify-center bg-[#05070d] p-6 text-slate-100">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 backdrop-blur transition hover:border-electric/40 hover:bg-electric/10 hover:text-electric"
        >
          <ArrowLeft size={14} />
          Back to Site
        </Link>

        <form
          action={async (formData: FormData) => {
            "use server";
            await signIn("credentials", {
              email: String(formData.get("email") || ""),
              password: String(formData.get("password") || ""),
              redirectTo: "/admin",
            });
          }}
          className="relative w-full rounded-[2rem] border border-white/10 bg-white/[0.045] p-8 shadow-glow backdrop-blur-xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-electric">Admin</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white">SKY Login</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">Use the demo credentials from your <code>.env</code> file.</p>

          <label className="mt-7 block text-sm font-semibold text-slate-300" htmlFor="email">Email</label>
          <Input id="email" name="email" type="email" defaultValue="admin@sky.in" className="mt-2" />

          <label className="mt-4 block text-sm font-semibold text-slate-300" htmlFor="password">Password</label>
          <Input id="password" name="password" type="password" defaultValue="admin123" className="mt-2" />

          <button className="mt-7 w-full rounded-full bg-electric px-5 py-3 text-sm font-black text-black transition hover:bg-white">
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
