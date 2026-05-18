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
    <SiteShell theme="amethyst" mainClassName="min-h-screen grid place-items-center py-20 px-6">
      <LocalSessionRedirect />
      <div className="w-full max-w-lg space-y-12">
        
        <CombinedLoginClient />

        <div className="flex justify-center gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
           <div className="flex items-center gap-2"><Shield size={12} /> Secure Access</div>
           <div className="flex items-center gap-2"><Database size={12} /> Local Persistence</div>
        </div>

      </div>
    </SiteShell>
  );
}
