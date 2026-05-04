"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  children: React.ReactNode;
  className?: string;
}

export function CodeBlock({ children, className }: CodeBlockProps) {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = async () => {
    // Helper to recursively extract text from React nodes
    const getText = (node: any): string => {
      if (typeof node === "string") return node;
      if (typeof node === "number") return node.toString();
      if (Array.isArray(node)) return node.map(getText).join("");
      if (node?.props?.children) return getText(node.props.children);
      return "";
    };

    const text = getText(children);
    
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  return (
    <div className="group relative my-6">
      <button
        onClick={copyToClipboard}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/40 text-slate-400 backdrop-blur-sm transition-all hover:bg-black/60 hover:text-white"
        title="Copy code"
      >
        {isCopied ? (
          <Check size={14} className="text-emerald-400" />
        ) : (
          <Copy size={14} />
        )}
      </button>
      <pre className={`overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d0f] p-5 text-sm leading-relaxed transition-colors group-hover:border-white/20 ${className}`}>
        <code>{children}</code>
      </pre>
    </div>
  );
}
