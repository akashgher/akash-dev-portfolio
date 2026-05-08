"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  LayoutGrid, 
  Library, 
  BookOpen, 
  PenLine, 
  Sparkles, 
  ShoppingBag, 
  Atom, 
  UserRound,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const mainTabs = [
  { label: "Home", href: "/", icon: Home },
  { label: "Projects", href: "/projects", icon: LayoutGrid },
];

const rightTabs = [
  { label: "Store", href: "/store", icon: ShoppingBag },
  { label: "About", href: "/about", icon: UserRound },
];

const extraTabs = [
  { label: "Case Studies", href: "/casestudies", icon: Library },
  { label: "Blogs", href: "/blogs", icon: BookOpen },
  { label: "Writings", href: "/writings", icon: PenLine },
  { label: "Studio", href: "/studio", icon: Sparkles },
  { label: "Labs", href: "/labs", icon: Atom },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  const isWorkActive = pathname ? extraTabs.some((tab) => {
    if (tab.href === "/") return pathname === "/";
    return pathname === tab.href || pathname.startsWith(tab.href + "/");
  }) : false;

  const renderTab = (tab: typeof mainTabs[0]) => {
    const isActive = tab.href === "/" ? pathname === "/" : pathname?.startsWith(tab.href);
    const Icon = tab.icon;

    return (
      <Link
        key={tab.href}
        href={tab.href}
        className={cn("mobile-nav-item", isActive && "mobile-nav-item-active")}
        onClick={() => setShowMore(false)}
      >
        <div className="mobile-nav-item-icon">
          <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
        </div>
        <span>{tab.label}</span>
      </Link>
    );
  };

  return (
    <nav className="mobile-bottom-nav">
      <div className="mobile-bottom-nav-inner-grid">
        {mainTabs.map(renderTab)}
        
        {/* Central Work Button */}
        <div className="relative">
          <button
            onClick={() => setShowMore(!showMore)}
            className={cn(
              "mobile-nav-item mobile-nav-item-center",
              isWorkActive && "mobile-nav-item-active"
            )}
          >
            <div className="mobile-nav-item-icon-center">
              <motion.div
                animate={{ rotate: showMore ? 90 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Library size={22} strokeWidth={2.5} />
              </motion.div>
            </div>
            <span>Work</span>
          </button>

          <AnimatePresence>
            {showMore && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                className="mobile-floating-dock"
              >
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none px-4 py-4 mask-fade-edges">
                  {extraTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = pathname?.startsWith(tab.href);
                    return (
                      <Link
                        key={tab.href}
                        href={tab.href}
                        className={cn(
                          "flex flex-col items-center gap-2 flex-shrink-0 min-w-[5.2rem] transition-all active:scale-90", 
                          isActive ? "text-[color:var(--shell-accent)]" : "text-slate-400"
                        )}
                        onClick={() => setShowMore(false)}
                      >
                        <div className={cn(
                          "grid h-12 w-12 place-items-center rounded-2xl border transition-all shadow-md", 
                          isActive 
                            ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)]" 
                            : "border-white/10 bg-white/5"
                        )}>
                          <Icon size={20} />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider">{tab.label.split(" ")[0]}</span>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {rightTabs.map(renderTab)}
      </div>
    </nav>
  );
}
