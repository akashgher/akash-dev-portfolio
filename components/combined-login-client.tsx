"use client";

import { useState } from "react";
import { skyDB, type LocalUser } from "@/lib/idb";
import { 
  User, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  ArrowRight, 
  Loader2, 
  AlertCircle, 
  Mail, 
  Lock,
  Bot
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signIn } from "next-auth/react";
import { GuestLoginLink } from "@/components/guest-login-link";
import { cn } from "@/lib/utils";

const inputClass =
  "login-m3-input w-full min-h-[3rem] bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--shell-accent)] focus:ring-2 focus:ring-[color:var(--shell-accent)]/25 transition-all";

const inputClassIcon =
  "login-m3-input w-full min-h-[3rem] bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/25 transition-all";

export function CombinedLoginClient() {
  const [tab, setTab] = useState<"workspace" | "admin">("workspace");
  const [localMode, setLocalMode] = useState<"login" | "signup">("signup");
  
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLocalAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (localMode === "signup") {
        const existing = await skyDB.getUser(username);
        if (existing) {
          setError("Username already exists locally.");
        } else {
          const newUser: LocalUser = {
            username,
            password,
            name,
            createdAt: Date.now()
          };
          await skyDB.saveUser(newUser);
          localStorage.setItem("sky_local_user", JSON.stringify({ username: newUser.username, name: newUser.name }));
          router.push("/account");
        }
      } else {
        const user = await skyDB.getUser(username);
        if (user && user.password === password) {
          localStorage.setItem("sky_local_user", JSON.stringify({ username: user.username, name: user.name }));
          router.push("/account");
        } else {
          setError("Invalid local credentials.");
        }
      }
    } catch {
      setError("An error occurred during local auth.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: adminEmail,
        password: adminPassword,
        redirect: false
      });

      if (result?.error) {
        setError("Invalid secure credentials.");
      } else {
        router.push("/admin");
      }
    } catch {
      setError("An authentication error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/account" });
    } catch {
      setError("Failed to initialize Google login.");
      setIsLoading(false);
    }
  };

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
            Akash {tab === "workspace" ? <span className="text-[color:var(--shell-accent)]">Accounts</span> : <span className="text-red-500">Admin</span>}
          </h1>
          <p className="text-sm sm:text-base text-slate-400 font-normal sm:font-medium max-w-sm mx-auto leading-relaxed px-2">
            {tab === "workspace" 
              ? "Sign in to your workspace, create a local profile, or continue as guest." 
              : "Administrator sign-in for content and site management."}
          </p>
        </div>
      </header>

      <div className="login-page-tabs flex p-1 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 shadow-soft">
        <button 
          type="button"
          onClick={() => { setTab("workspace"); setError(""); }}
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
          onClick={() => { setTab("admin"); setError(""); }}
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
                  onClick={() => { setLocalMode("signup"); setError(""); }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-2.5 min-h-[2.5rem] rounded-lg text-xs font-semibold transition-all",
                    localMode === "signup" ? "bg-white/15 text-white shadow-sm" : "text-slate-400 active:bg-white/5"
                  )}
                >
                  <UserPlus size={15} />
                  <span className="sm:hidden">Sign up</span>
                  <span className="hidden sm:inline">Create Local Account</span>
                </button>
                <button 
                  type="button"
                  onClick={() => { setLocalMode("login"); setError(""); }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-2.5 min-h-[2.5rem] rounded-lg text-xs font-semibold transition-all",
                    localMode === "login" ? "bg-white/15 text-white shadow-sm" : "text-slate-400 active:bg-white/5"
                  )}
                >
                  <LogIn size={15} />
                  <span>Sign in</span>
                </button>
              </div>

              <form onSubmit={handleLocalAuth} className="space-y-4">
                {localMode === "signup" && (
                  <div className="space-y-1.5">
                    <label className="login-m3-label text-xs font-medium text-slate-400 ml-0.5">Full name</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className={inputClass}
                      autoComplete="name"
                      required
                    />
                  </div>
                )}
                
                <div className="space-y-1.5">
                  <label className="login-m3-label text-xs font-medium text-slate-400 ml-0.5">Username</label>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johndoe123"
                    className={inputClass}
                    autoComplete="username"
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

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -8 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium"
                    role="alert"
                  >
                    <AlertCircle size={16} className="shrink-0 mt-0.5" /> 
                    <span>{error}</span>
                  </motion.div>
                )}

                <button 
                  disabled={isLoading}
                  type="submit"
                  className="login-m3-btn-primary w-full flex items-center justify-center gap-2 min-h-[3rem] py-3.5 rounded-xl bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast,#fff)] font-semibold text-sm hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 shadow-glow"
                >
                  {isLoading ? <Loader2 size={20} className="animate-spin" /> : localMode === "signup" ? "Create account" : "Sign in"}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs text-slate-500 font-medium">or</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <button 
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="login-m3-btn-outlined w-full flex items-center justify-center gap-3 min-h-[3rem] py-3 rounded-xl bg-white text-slate-900 font-semibold text-sm hover:bg-slate-100 transition-all active:scale-[0.98] disabled:opacity-50 border border-white/20"
              >
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>

              <div className="pt-3 flex flex-col items-center gap-2 border-t border-white/10">
                <GuestLoginLink />
                <p className="text-[11px] text-center text-slate-500 leading-relaxed max-w-[18rem]">
                  Local accounts stay in this browser only — not synced across devices.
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
              <form onSubmit={handleAdminAuth} className="space-y-4">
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

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -8 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium"
                    role="alert"
                  >
                    <AlertCircle size={16} className="shrink-0 mt-0.5" /> 
                    <span>{error}</span>
                  </motion.div>
                )}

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
  );
}
