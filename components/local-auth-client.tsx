"use client";

import { useState } from "react";
import { skyDB, type LocalUser } from "@/lib/idb";
import { User, LogIn, UserPlus, ShieldCheck, ArrowRight, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export function LocalAuthClient() {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (mode === "signup") {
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

  return (
    <div className="space-y-6">
      <div className="flex p-1 rounded-xl bg-white/5 border border-white/10">
        <button 
          onClick={() => setMode("signup")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${mode === "signup" ? "bg-white text-black shadow-glow" : "text-slate-400 hover:text-white"}`}
        >
          <UserPlus size={14} /> Create Local Account
        </button>
        <button 
          onClick={() => setMode("login")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${mode === "login" ? "bg-white text-black shadow-glow" : "text-slate-400 hover:text-white"}`}
        >
          <LogIn size={14} /> Sign In
        </button>
      </div>

      <form onSubmit={handleAction} className="space-y-4">
        {mode === "signup" && (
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
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : mode === "signup" ? "Create Account" : "Sign In"}
          {!isLoading && <ArrowRight size={18} />}
        </button>
      </form>

      <p className="text-[9px] text-center text-slate-500 font-medium">
        This account is stored strictly in your browser's IndexedDB. 
        It will not work on other devices or browsers.
      </p>
    </div>
  );
}
