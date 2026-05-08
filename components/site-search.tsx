"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Boxes, FileText, Gamepad2, Hash, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

import type { SearchItem } from "@/lib/types";

const typeMeta = {
  project: { label: "Project", icon: Gamepad2 },
  blog: { label: "Article", icon: BookOpen },
  writing: { label: "Writing", icon: FileText },
  asset: { label: "Asset", icon: Boxes },
  tag: { label: "Topic", icon: Hash },
};

export function SiteSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 6);
    return items
      .map((item) => {
        const haystack = [item.title, item.summary, item.type, ...(item.tags || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        const score = haystack.includes(q) ? (item.title.toLowerCase().includes(q) ? 2 : 1) : 0;
        return { item, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item)
      .slice(0, 8);
  }, [items, query]);

  const open = focused || query.length > 0;

  return (
    <div className="site-search">
      <div className="site-search-field">
        <Search size={16} aria-hidden="true" />
        <input
          value={query}
          onFocus={() => setFocused(true)}
          onChange={(event) => setQuery(event.target.value)}
          onBlur={() => window.setTimeout(() => setFocused(false), 180)}
          placeholder="Search posts, projects, assets..."
          aria-label="Search posts, projects, and game assets"
        />
        {query ? (
          <button 
            type="button" 
            onClick={() => {
              setQuery("");
              setFocused(false);
            }} 
            aria-label="Clear search"
          >
            <X size={14} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="site-search-popover"
          >
            <div className="site-search-header">
              <span>{query ? `Results for “${query}”` : "Quick search"}</span>
              <span>{results.length} found</span>
            </div>
            <div className="site-search-results">
              {results.length ? (
                results.map((item, index) => {
                  const Icon = typeMeta[item.type].icon;
                  return (
                    <Link key={`${item.type}-${item.href}-${index}`} href={item.href} className="site-search-result">
                      <span className={cn("site-search-result-icon", `site-search-result-icon-${item.type}`)}>
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="site-search-result-title">{item.title}</span>
                        <span className="site-search-result-meta">
                          {typeMeta[item.type].label}
                          {item.summary ? ` · ${item.summary}` : ""}
                        </span>
                      </span>
                    </Link>
                  );
                })
              ) : (
                <div className="site-search-empty">No matching content found.</div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
