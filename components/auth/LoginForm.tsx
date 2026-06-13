'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { User, LogIn, UserPlus, ArrowRight, Loader2, AlertCircle, Mail, Lock, Bot, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GuestLoginLink } from '@/components/guest-login-link'
import { signIn } from 'next-auth/react'

const inputClass =
  "login-m3-input w-full min-h-[3rem] bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--shell-accent)] focus:ring-2 focus:ring-[color:var(--shell-accent)]/25 transition-all";

const inputClassIcon =
  "login-m3-input w-full min-h-[3rem] bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/25 transition-all";

export function LoginForm() {
  const supabase = createClient()
  const router = useRouter()
  
  const [tab, setTab] = useState<'workspace' | 'admin'>('workspace')
  const [localMode, setLocalMode] = useState<'login' | 'signup'>('login')
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleWorkspaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const result =
        localMode === 'login'
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({ email, password })

      if (result.error) {
        setError(result.error.message)
      } else if (localMode === 'signup') {
        setSuccess('Check your email to confirm your account.')
      } else {
        router.push('/account')
        router.refresh()
      }
    } catch {
      setError('An error occurred during authentication.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = await signIn("credentials", {
        email: adminEmail,
        password: adminPassword,
        redirect: false
      })

      if (result?.error) {
        setError("Invalid secure credentials.")
        setIsLoading(false)
        return
      }


      router.push("/admin")
      router.refresh();
    } catch {
      setError("An authentication error occurred.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login-page-client w-full max-w-lg mx-auto space-y-5 sm:space-y-8">
      <header className="login-page-hero text-center space-y-3 sm:space-y-4">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-[color:var(--shell-accent)]/20 blur-3xl rounded-full scale-90" />
          <div className="relative h-14 w-14 sm:h-20 sm:w-20 mx-auto rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 grid place-items-center shadow-glow">
            {tab === "workspace" ? (
              <Bot size={28} className="sm:hidden text-[color:var(--shell-accent)]" />
            ) : (
              <ShieldCheck size={28} className="sm:hidden text-red-500" />
            )}
            {tab === "workspace" ? (
              <Bot size={40} className="hidden sm:block text-[color:var(--shell-accent)]" />
            ) : (
              <ShieldCheck size={40} className="hidden sm:block text-red-500" />
            )}
          </div>
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          <h1 className="login-page-title text-2xl sm:text-4xl lg:text-5xl font-bold sm:font-black text-white tracking-tight leading-tight">
            Sky {tab === "workspace" ? <span className="text-[color:var(--shell-accent)]">Accounts</span> : <span className="text-red-500">Admin</span>}
          </h1>
          <p className="text-sm sm:text-base text-slate-400 font-normal sm:font-medium max-w-sm mx-auto leading-relaxed px-2">
            {tab === "workspace" 
              ? "Sign in to your workspace, create a cloud profile, or continue as guest." 
              : "Administrator sign-in for content and site management."}
          </p>
        </div>
      </header>

      <div className="login-page-tabs flex p-1 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 shadow-soft">
        <button 
          type="button"
          onClick={() => { setTab("workspace"); setError(""); setSuccess(""); }}
          className={cn(
            "login-tab-btn flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-3 sm:py-3 min-h-[2.75rem] rounded-lg sm:rounded-xl text-xs font-semibold sm:font-black sm:uppercase sm:tracking-widest transition-all",
            tab === "workspace" 
              ? "bg-white text-black shadow-glow" 
              : "text-slate-400 hover:text-white active:bg-white/5"
          )}
        >
          <User size={16} className="shrink-0" />
          <span className="sm:hidden">Workspace</span>
          <span className="hidden sm:inline">Workspace Profile</span>
        </button>
        <button 
          type="button"
          onClick={() => { setTab("admin"); setError(""); setSuccess(""); }}
          className={cn(
            "login-tab-btn flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-3 min-h-[2.75rem] rounded-lg sm:rounded-xl text-xs font-semibold sm:font-black sm:uppercase sm:tracking-widest transition-all",
            tab === "admin" 
              ? "bg-red-500 text-white shadow-glow" 
              : "text-slate-400 hover:text-white active:bg-white/5"
          )}
        >
          <ShieldCheck size={16} className="shrink-0" />
          <span className="sm:hidden">Admin</span>
          <span className="hidden sm:inline">Admin Access</span>
        </button>
      </div>

      <div className="login-page-card p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        
        <div className={cn(
          "absolute top-0 right-0 h-1 w-20 sm:w-24 transition-colors duration-500",
          tab === "workspace" ? "bg-[color:var(--shell-accent)]" : "bg-red-500"
        )} />

        <AnimatePresence mode="wait">
          {tab === "workspace" ? (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 sm:space-y-6"
            >
              <div className="login-page-subtabs flex p-1 rounded-xl bg-white/5 border border-white/10">
                <button 
                  type="button"
                  onClick={() => { setLocalMode("login"); setError(""); setSuccess(""); }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-2.5 min-h-[2.5rem] rounded-lg text-xs font-semibold transition-all",
                    localMode === "login" ? "bg-white/15 text-white shadow-sm" : "text-slate-400 active:bg-white/5"
                  )}
                >
                  <LogIn size={15} />
                  <span>Sign in</span>
                </button>
                <button 
                  type="button"
                  onClick={() => { setLocalMode("signup"); setError(""); setSuccess(""); }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-2.5 min-h-[2.5rem] rounded-lg text-xs font-semibold transition-all",
                    localMode === "signup" ? "bg-white/15 text-white shadow-sm" : "text-slate-400 active:bg-white/5"
                  )}
                >
                  <UserPlus size={15} />
                  <span className="sm:hidden">Sign up</span>
                  <span className="hidden sm:inline">Create Account</span>
                </button>
              </div>

              <form onSubmit={handleWorkspaceSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="login-m3-label text-xs font-medium text-slate-400 ml-0.5">Email</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="login-m3-label text-xs font-medium text-slate-400 ml-0.5">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClass}
                    autoComplete={localMode === "signup" ? "new-password" : "current-password"}
                    required
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0, y: -8 }} 
                      animate={{ opacity: 1, height: 'auto', y: 0 }} 
                      exit={{ opacity: 0, height: 0, y: -8 }}
                      className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium overflow-hidden"
                      role="alert"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" /> 
                      <span>{error}</span>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0, y: -8 }} 
                      animate={{ opacity: 1, height: 'auto', y: 0 }} 
                      exit={{ opacity: 0, height: 0, y: -8 }}
                      className="flex items-start gap-2 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium overflow-hidden"
                      role="alert"
                    >
                      <User size={16} className="shrink-0 mt-0.5" /> 
                      <span>{success}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button 
                  disabled={isLoading}
                  type="submit"
                  className="login-m3-btn-primary w-full flex items-center justify-center gap-2 min-h-[3rem] py-3.5 rounded-xl bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast,#fff)] font-semibold text-sm hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 shadow-glow mt-2"
                >
                  {isLoading ? <Loader2 size={20} className="animate-spin" /> : localMode === "signup" ? "Create account" : "Sign in"}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="pt-4 flex flex-col items-center gap-2 border-t border-white/10">
                <GuestLoginLink />
                <p className="text-[11px] text-center text-slate-500 leading-relaxed max-w-[18rem]">
                  Guest settings stay in this browser only. Cloud sync requires an account.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 sm:space-y-6"
            >
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="login-m3-label text-xs font-medium text-slate-400 ml-0.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
                    <input 
                      type="email" 
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@sky.in"
                      className={inputClassIcon}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="login-m3-label text-xs font-medium text-slate-400 ml-0.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
                    <input 
                      type="password" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputClassIcon}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0, y: -8 }} 
                      animate={{ opacity: 1, height: 'auto', y: 0 }} 
                      exit={{ opacity: 0, height: 0, y: -8 }}
                      className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium overflow-hidden"
                      role="alert"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" /> 
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button 
                  disabled={isLoading}
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 min-h-[3rem] py-3.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-all active:scale-[0.98] disabled:opacity-50 shadow-glow"
                >
                  {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Sign in to admin"}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>

              <p className="text-xs text-center text-slate-500 leading-relaxed border-t border-white/10 pt-4">
                Protected administrative access for site owners.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
