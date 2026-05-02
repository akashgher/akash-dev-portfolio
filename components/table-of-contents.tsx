"use client";

import { useEffect, useRef, useState } from "react";
import type { TocItem } from "@/lib/toc";

export type { TocItem };

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync with navbar settings toggle (data-toc-enabled on <html>)
  useEffect(() => {
    function readTocPref() {
      const val = document.documentElement.dataset.tocEnabled;
      setVisible(val === undefined || val === "true");
    }
    readTocPref();
    const observer = new MutationObserver(readTocPref);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-toc-enabled"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!items.length) return;
    const ids = items.map((i) => i.id);

    observer.current?.disconnect();
    observer.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.current!.observe(el);
    });

    return () => observer.current?.disconnect();
  }, [items]);

  if (!items.length || !visible || items.length < 3) return null;

  function handleEnter() {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setOpen(true);
  }

  function handleLeave() {
    hideTimer.current = setTimeout(() => setOpen(false), 180);
  }

  return (
    <div
      className="fixed right-0 top-1/2 z-50 -translate-y-1/2 no-print"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {/* Trigger — vertical lines tab on the right edge */}
      <div
        className={`flex cursor-pointer flex-col items-center justify-center gap-[5px] rounded-l-xl border border-r-0 border-white/15 bg-white/[0.06] px-[7px] py-4 shadow-lg backdrop-blur-md transition-all duration-200 ${
          open ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        aria-label="Show table of contents"
      >
        {items.slice(0, Math.min(items.length, 8)).map((item) => (
          <span
            key={item.id}
            className={`block rounded-full transition-all duration-200 ${
              item.level === 2 ? "w-5" : item.level === 3 ? "w-3.5" : "w-2.5"
            } h-[2px] ${
              activeId === item.id
                ? "bg-[color:var(--shell-accent)]"
                : "bg-white/30"
            }`}
          />
        ))}
      </div>

      {/* Floating TOC popup panel */}
      <nav
        aria-label="Table of contents"
        className={`absolute right-full top-1/2 mr-3 -translate-y-1/2 w-64 max-h-[70vh] overflow-y-auto overflow-x-hidden rounded-2xl border border-white/12 bg-[#0f0c1a]/92 p-5 shadow-2xl backdrop-blur-xl transition-all duration-250 ${
          open
            ? "opacity-100 translate-x-0 pointer-events-auto"
            : "opacity-0 translate-x-4 pointer-events-none"
        }`}
      >
        <p className="mb-3 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">
          On this page
        </p>
        <ul className="space-y-0.5">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                    setActiveId(item.id);
                    hideTimer.current = setTimeout(() => setOpen(false), 500);
                  }}
                  style={{
                    paddingLeft: item.level === 2 ? "0" : item.level === 3 ? "0.875rem" : "1.5rem",
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-[0.8rem] font-semibold leading-snug transition-all duration-150 ${
                    isActive
                      ? "bg-[color:var(--shell-accent)]/10 text-[color:var(--shell-accent)]"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                      isActive ? "bg-[color:var(--shell-accent)]" : "bg-white/20"
                    }`}
                  />
                  <span>{item.text}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
