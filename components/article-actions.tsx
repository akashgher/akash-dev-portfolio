"use client";

import { useState } from "react";
import { Link2, Printer, Check } from "lucide-react";
import { Badge } from "./ui";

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
      <button onClick={copyLink} className="group transition-transform active:scale-95">
        <Badge 
          className={`h-7 px-3 flex items-center gap-1.5 text-[10px] font-bold tracking-tight transition-all duration-300 border ${
            copied 
              ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" 
              : "border-violet-500/20 bg-violet-500/5 text-violet-300 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-200"
          }`}
        >
          {copied ? <Check size={11} className="animate-in zoom-in duration-300" /> : <Link2 size={11} className="group-hover:rotate-[-15deg] transition-transform" />}
          <span>{copied ? "Copied!" : "Copy link"}</span>
        </Badge>
      </button>

      <button onClick={savePdf} className="group transition-transform active:scale-95">
        <Badge className="h-7 px-3 flex items-center gap-1.5 text-[10px] font-bold tracking-tight border border-blue-500/20 bg-blue-500/5 text-blue-300 transition-all duration-300 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-200">
          <Printer size={11} className="group-hover:translate-y-0.5 transition-transform" />
          <span>Print / Save as PDF</span>
        </Badge>
      </button>
    </div>
  );
}
