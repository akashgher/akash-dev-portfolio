"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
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

export function SiteSearch() {
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeType, setActiveType] = useState<keyof typeof typeMeta | "all">("all");
  const [placeholder, setPlaceholder] = useState("Search posts, projects, assets...");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Modern typewriter placeholder animation for mobile users
  useEffect(() => {
    if (!isMobile) {
      setPlaceholder(loading ? "Loading index..." : "Search posts, projects, assets...");
      return;
    }
    if (loading) {
      setPlaceholder("Loading index...");
      return;
    }

    const words = ["posts", "projects", "articles", "assets", "products"];
    const basePrefix = "Search ";
    const baseSuffix = "...";
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let loopCount = 0;
    let timer: NodeJS.Timeout;

    const tick = () => {
      const currentWord = words[wordIndex];
      
      if (!isDeleting) {
        // Typing phase
        const typedPart = currentWord.slice(0, charIndex + 1);
        setPlaceholder(`${basePrefix}${typedPart}${baseSuffix}`);
        charIndex++;

        if (charIndex === currentWord.length) {
          // Pause when word is fully typed
          timer = setTimeout(() => {
            isDeleting = true;
            tick();
          }, 1500);
          return;
        }
      } else {
        // Deleting phase
        const typedPart = currentWord.slice(0, charIndex - 1);
        setPlaceholder(`${basePrefix}${typedPart || " "}${baseSuffix}`); // Safe spacer to prevent shifts
        charIndex--;

        if (charIndex === 0) {
          isDeleting = false;
          wordIndex++;

          if (wordIndex === words.length) {
            wordIndex = 0;
            loopCount++;
            if (loopCount >= 2) {
              // Settle on the full static placeholder after 2 full loops
              setPlaceholder("Search posts, projects, assets...");
              return;
            }
          }
          // Pause briefly before typing the next word
          timer = setTimeout(tick, 300);
          return;
        }
      }

      // 85ms typing speed, 40ms deleting speed
      const nextSpeed = isDeleting ? 40 : 85;
      timer = setTimeout(tick, nextSpeed);
    };

    tick();

    return () => clearTimeout(timer);
  }, [isMobile, loading]);

  const fetchItems = async () => {
    if (items.length > 0 || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/search");
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleFocus = () => {
    setFocused(true);
    fetchItems();
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    
    let filteredItems = items;
    if (activeType !== "all") {
      filteredItems = items.filter(item => item.type === activeType);
    }

    if (!q) return filteredItems.slice(0, 6);
    
    return filteredItems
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
  }, [items, query, activeType]);

  const open = isMobile ? query.trim().length > 0 : (focused || query.length > 0);

  // Lock body scroll on mobile when search panel is open
  useEffect(() => {
    if (open && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, isMobile]);

  return (
    <div className="site-search">
      <div className="site-search-field">
        {loading ? <Search size={16} className="animate-pulse text-orbit" /> : <Search size={16} aria-hidden="true" />}
        <input
          value={query}
          onFocus={handleFocus}
          onChange={(event) => setQuery(event.target.value)}
          onBlur={() => window.setTimeout(() => setFocused(false), 180)}
          placeholder={placeholder}
          aria-label="Search posts, projects, and game assets"
        />
        {query ? (
          <button 
            type="button" 
            onClick={() => {
              setQuery("");
              setFocused(false);
              setActiveType("all");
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

            {/* Gmail-style Category Filters */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none px-4 py-3 border-b border-white/10 bg-white/[0.04]">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setActiveType("all");
                }}
                onMouseDown={(e) => e.preventDefault()} // Prevent blur
                className={cn(
                  "flex-shrink-0 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all",
                  activeType === "all" 
                    ? "bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] shadow-lg shadow-[color:var(--shell-accent-soft)]" 
                    : "bg-white/10 text-slate-400 hover:bg-white/20 hover:text-white"
                )}
              >
                All
              </button>
              {(Object.entries(typeMeta) as [keyof typeof typeMeta, typeof typeMeta.blog][]).map(([type, meta]) => {
                const Icon = meta.icon;
                return (
                  <button
                    key={type}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveType(type);
                    }}
                    onMouseDown={(e) => e.preventDefault()} // Prevent blur
                    className={cn(
                      "flex-shrink-0 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5",
                      activeType === type 
                        ? "bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] shadow-lg shadow-[color:var(--shell-accent-soft)]" 
                        : "bg-white/10 text-slate-400 hover:bg-white/20 hover:text-white"
                    )}
                  >
                    <Icon size={12} />
                    {meta.label}
                  </button>
                );
              })}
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
                <div className="site-search-empty">
                  {activeType !== 'all' 
                    ? `No ${typeMeta[activeType].label.toLowerCase()}s found matching your search.`
                    : "No matching content found."
                  }
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
