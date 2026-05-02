"use client";

import { useState } from "react";
import { Link2, FileDown, Check, Share2 } from "lucide-react";
import { MagneticIconButton } from "./magnetic-icon";

export function ArticleActions({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const savePdf = () => {
    window.print();
  };

  return (
    <div className="flex items-center gap-2 no-print">
      <button
        onClick={copyLink}
        className={`group flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all duration-300 ${
          copied 
            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" 
            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-electric/40 hover:bg-electric/10 hover:text-electric"
        }`}
      >
        <span className="relative">
          {copied ? <Check size={14} className="animate-in zoom-in duration-300" /> : <Link2 size={14} className="group-hover:rotate-[-15deg] transition-transform" />}
        </span>
        <span>{copied ? "Copied!" : "Copy link"}</span>
      </button>

      <button
        onClick={savePdf}
        className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[12px] font-bold text-slate-300 transition-all duration-300 hover:border-electric/40 hover:bg-electric/10 hover:text-electric"
      >
        <FileDown size={14} className="group-hover:translate-y-0.5 transition-transform" />
        <span>Save as PDF</span>
      </button>
    </div>
  );
}
