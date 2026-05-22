import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { LocalSessionRedirect } from "@/components/local-session-redirect";
import { CombinedLoginClient } from "@/components/combined-login-client";
import { Shield, Database } from "lucide-react";

export default async function LoginPage() {
  const session = await auth();
  
  if (session) {
    redirect("/account");
  }

  return (
    <SiteShell
      theme="amethyst"
      footerVariant="compact"
      mainClassName="login-page-main min-h-[100dvh] flex flex-col items-center justify-start sm:justify-center pt-3 sm:pt-8 pb-0 sm:pb-8 px-4 sm:px-6"
    >
      <LocalSessionRedirect />
      <div className="login-page w-full max-w-lg space-y-5 sm:space-y-10 flex-1 sm:flex-none flex flex-col justify-center">
        <CombinedLoginClient />

        <div className="login-page-trust flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-[10px] font-medium sm:font-bold sm:uppercase tracking-normal sm:tracking-[0.2em] text-slate-500 sm:text-slate-600">
          <div className="flex items-center gap-2">
            <Shield size={14} className="shrink-0 text-[color:var(--shell-accent)]" />
            <span>Secure access</span>
          </div>
          <div className="hidden sm:block h-3 w-px bg-white/10" aria-hidden />
          <div className="flex items-center gap-2">
            <Database size={14} className="shrink-0 text-[color:var(--shell-accent)]" />
            <span>Local persistence</span>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
