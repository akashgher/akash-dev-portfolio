"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Database, RefreshCw, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

type SyncResult = {
  slug: string;
  success: boolean;
  error?: any;
};

export function SyncControl() {
  const router = useRouter();
  const [isSyncing, setIsSyncing] = useState(false);
  const [results, setResults] = useState<SyncResult[] | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  const triggerSync = async () => {
    setIsSyncing(true);
    setResults(null);
    setErrorMsg("");
    
    try {
      const response = await fetch("/api/migrate");
      const data = await response.json();
      
      if (!response.ok || !data.message) {
        throw new Error(data.error || "Failed to trigger migration script.");
      }
      
      setResults(data.results || []);
      router.refresh();
    } catch (err: any) {
      console.error("Migration request error:", err);
      setErrorMsg(err.message || "An unexpected error occurred during migration.");
    } finally {
      setIsSyncing(false);
    }
  };

  const successCount = results?.filter(r => r.success).length || 0;
  const failureCount = results?.filter(r => !r.success).length || 0;

  return (
    <div className="rounded-2xl border border-electric/25 bg-zinc-950 p-6 space-y-5 shadow-[0_4px_30px_rgba(53,215,255,0.05)] relative overflow-hidden">
      {/* Decorative background pulse if syncing */}
      {isSyncing && (
        <div className="absolute inset-0 bg-gradient-to-r from-electric/5 to-transparent animate-pulse pointer-events-none" />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Database size={20} className="text-electric" />
            <span>Local Codebase Sync</span>
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Sync premium course definitions and curricula from local markdown files (<code className="text-electric/80 font-mono">content/courses/paid/*.md</code>) directly to your Supabase tables.
          </p>
        </div>
        
        <button
          onClick={triggerSync}
          disabled={isSyncing}
          className={`flex items-center justify-center gap-2 rounded-xl bg-electric px-5 py-3 text-xs font-black text-black hover:brightness-95 active:scale-98 transition disabled:opacity-50 shadow-[0_0_20px_rgba(53,215,255,0.25)] shrink-0`}
        >
          <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
          {isSyncing ? "Syncing..." : "Sync from Codebase"}
        </button>
      </div>

      {/* Error Output */}
      {errorMsg && (
        <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-bold flex items-start gap-2">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sync Status / Summary */}
      {results && (
        <div className="space-y-3.5 border-t border-white/5 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/40 border border-white/5 rounded-xl p-3 px-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-405 text-emerald-400" />
              <span className="text-xs font-extrabold text-white">
                Sync complete: {successCount} successful, {failureCount} failed.
              </span>
            </div>
            
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-[10px] font-black uppercase text-electric hover:underline flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>{showDetails ? "Hide" : "Show"} Details</span>
              {showDetails ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {/* Details breakdown */}
          {showDetails && (
            <div className="rounded-xl border border-zinc-900 bg-black/40 overflow-hidden divide-y divide-zinc-900 max-h-60 overflow-y-auto scrollbar-thin">
              {results.map((res) => (
                <div key={res.slug} className="p-3 px-4 flex items-center justify-between text-xs gap-3">
                  <div className="flex flex-col">
                    <span className="font-bold text-white">{res.slug}</span>
                    {!res.success && (
                      <span className="text-[10px] text-red-400 font-mono mt-0.5">
                        Error: {JSON.stringify(res.error)}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded shrink-0 ${
                    res.success 
                      ? "bg-emerald-950/30 text-emerald-400 border border-emerald-900/30" 
                      : "bg-red-950/30 text-red-400 border border-red-900/30"
                  }`}>
                    {res.success ? "Success" : "Failed"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
