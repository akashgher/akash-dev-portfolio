import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SiteShell } from '@/components/site-shell'
import { LoginForm } from '@/components/auth/LoginForm'
import { Shield, Database } from 'lucide-react'
import { GuestLoginLink } from '@/components/guest-login-link'
import { auth } from '@/auth'

export default async function LoginPage() {
  // Check NextAuth session first — if admin is already signed in, redirect
  const nextAuthSession = await auth()
  if (nextAuthSession?.user?.role === 'ADMIN') {
    redirect('/admin')
  }

  const supabase = await createClient()

  let user = null
  if (supabase) {
    const { data } = await supabase.auth.getUser()
    user = data.user
  }

  if (user) {
    redirect('/account')
  }

  if (!supabase) {
    return (
      <SiteShell
        theme="amethyst"
        footerVariant="compact"
        mainClassName="login-page-main min-h-[100dvh] flex flex-col items-center justify-start sm:justify-center pt-3 sm:pt-8 pb-0 sm:pb-8 px-4 sm:px-6"
      >
        <div className="w-full max-w-md mx-auto p-8 rounded-[2rem] border border-white/10 bg-[#161122]/40 shadow-2xl backdrop-blur-xl text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5">
            <Shield size={28} className="text-[color:var(--shell-accent)]" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Guest Mode</h2>
          <p className="mt-4 text-sm text-slate-400 leading-relaxed">
            You are browsing as a local guest. Your theme preferences and settings are saved in your browser.
          </p>
          <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">What works locally</p>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 shrink-0" />
                Theme &amp; vibe preferences
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 shrink-0" />
                Full portfolio browsing
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 shrink-0" />
                Sky AI assistant
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600 shrink-0" />
                <span className="text-slate-500">Cloud sync &amp; profiles (requires setup)</span>
              </li>
            </ul>
          </div>
          <div className="mt-6">
            <GuestLoginLink />
          </div>
        </div>
      </SiteShell>
    )
  }

  return (
    <SiteShell
      theme="amethyst"
      footerVariant="compact"
      mainClassName="login-page-main min-h-[100dvh] flex flex-col items-center justify-start sm:justify-center pt-3 sm:pt-8 pb-0 sm:pb-8 px-4 sm:px-6"
    >
      <div className="login-page w-full max-w-lg space-y-5 sm:space-y-10 flex-1 sm:flex-none flex flex-col justify-center">
        <LoginForm />

        <div className="login-page-trust flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-[10px] font-medium sm:font-bold sm:uppercase tracking-normal sm:tracking-[0.2em] text-slate-500 sm:text-slate-600">
          <div className="flex items-center gap-2">
            <Shield size={14} className="shrink-0 text-[color:var(--shell-accent)]" />
            <span>Secure Supabase Auth</span>
          </div>
          <div className="hidden sm:block h-3 w-px bg-white/10" aria-hidden />
          <div className="flex items-center gap-2">
            <Database size={14} className="shrink-0 text-[color:var(--shell-accent)]" />
            <span>Cloud Sync</span>
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
