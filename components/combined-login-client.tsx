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

export function CombinedLoginClient() {
  // Navigation & Tab state
  const [tab, setTab] = useState<"workspace" | "admin">("workspace");
  const [localMode, setLocalMode] = useState<"login" | "signup">("signup");
  
  // Input fields
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  // UI state
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Handle Local Database Authentication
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
    } catch (e) {
      setError("An error occurred during local auth.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Secure Cloud/Admin Authentication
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
    } catch (e) {
      setError("An authentication error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google OAuth Authentication
  const handleGoogleLogin = async () => {
    setError("");
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/account" });
    } catch (e) {
      setError("Failed to initialize Google login.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-8">
      
      {/* Dynamic Header */}
      <div className="text-center space-y-4">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-[color:var(--shell-accent)]/20 blur-3xl rounded-full" />
          <div className="relative h-20 w-20 mx-auto rounded-3xl bg-white/5 border border-white/10 grid place-items-center shadow-glow">
            {tab === "workspace" ? (
              <Bot size={40} className="text-[color:var(--shell-accent)]" />
            ) : (
              <ShieldCheck size={40} className="text-red-500" />
            )}
          </div>
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter">
          Sky {tab === "workspace" ? <span className="text-[color:var(--shell-accent)]">Accounts</span> : <span className="text-red-500">Admin</span>}
        </h1>
        <p className="text-slate-400 font-medium max-w-sm mx-auto">
          {tab === "workspace" 
            ? "Access your personalized developer workspace or manage local data." 
            : "Sign in to manage MDX writings, analytics, and showcase files."}
        </p>
      </div>

      {/* Primary Gateway Tab Switcher */}
      <div className="flex p-1 rounded-2xl bg-white/5 border border-white/10 shadow-soft">
        <button 
          onClick={() => { setTab("workspace"); setError(""); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            tab === "workspace" 
              ? "bg-white text-black shadow-glow" 
              : "text-slate-400 hover:text-white"
          }`}
        >
          <User size={14} /> Workspace Profile
        </button>
        <button 
          onClick={() => { setTab("admin"); setError(""); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            tab === "admin" 
              ? "bg-red-500 text-white shadow-glow" 
              : "text-slate-400 hover:text-white"
          }`}
        >
          <ShieldCheck size={14} /> Admin Access
        </button>
      </div>

      {/* Main Authentication Box */}
      <div className="p-8 rounded-[2.5rem] bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        
        {/* Decorative corner accent */}
        <div className={`absolute top-0 right-0 h-1.5 w-24 transition-colors duration-500 ${
          tab === "workspace" ? "bg-[color:var(--shell-accent)]" : "bg-red-500"
        }`} />

        <AnimatePresence mode="wait">
          {tab === "workspace" ? (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Local Account Sub-Tabs */}
              <div className="flex p-1 rounded-xl bg-white/5 border border-white/10">
                <button 
                  onClick={() => { setLocalMode("signup"); setError(""); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    localMode === "signup" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <UserPlus size={14} /> Create Local Account
                </button>
                <button 
                  onClick={() => { setLocalMode("login"); setError(""); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    localMode === "login" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <LogIn size={14} /> Sign In
                </button>
              </div>

              {/* Local Action Form */}
              <form onSubmit={handleLocalAuth} className="space-y-4">
                {localMode === "signup" && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                      required
                    />
                  </div>
                )}
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Username</label>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johndoe123"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    required
                  />
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                    <AlertCircle size={14} /> {error}
                  </motion.div>
                )}

                <button 
                  disabled={isLoading}
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-blue-500 text-white font-black text-sm hover:bg-blue-600 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : localMode === "signup" ? "Create Account" : "Sign In"}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>

              {/* Dividers */}
              <div className="flex items-center gap-4 py-2">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Or connect with</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* Google login Button */}
              <button 
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white text-black font-bold text-sm hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
              >
                Continue with Google
              </button>

              {/* Guest Login */}
              <div className="pt-2 flex items-center justify-center gap-4 border-t border-white/5">
                <GuestLoginLink />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Secure Credentials Form */}
              <form onSubmit={handleAdminAuth} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                      type="email" 
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@sky.in"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white text-sm placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                      type="password" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white text-sm placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                    <AlertCircle size={14} /> {error}
                  </motion.div>
                )}

                <button 
                  disabled={isLoading}
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-red-500 text-white font-black text-sm hover:bg-red-600 transition-all active:scale-95 disabled:opacity-50 shadow-glow"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Sign In to Admin Center"}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="pt-2 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest border-t border-white/5">
                🔒 Protected administrative access
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}
