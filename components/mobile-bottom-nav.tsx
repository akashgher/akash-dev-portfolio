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
import { useState, useEffect } from "react";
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

const containerVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 35 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 420,
      damping: 26,
      mass: 0.8,
      staggerChildren: 0.04,
      delayChildren: 0.02
    }
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 35,
    transition: {
      type: "spring",
      stiffness: 420,
      damping: 28,
      mass: 0.8
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.85 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 350, damping: 20 }
  }
};

export function MobileBottomNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);
  const [isDraggedDown, setIsDraggedDown] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.mobileDockOpen = String(showMore);
      // Lock scroll on body when the "More" drawer is open
      if (showMore) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
    }
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
      }
    };
  }, [showMore]);

  useEffect(() => {
    setShowMore(false);
  }, [pathname]);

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

  const hasCurve = !(showMore && !isDraggedDown);

  return (
    <motion.nav 
      className={cn(
        "mobile-bottom-nav",
        showMore && "!overflow-visible",
        hasCurve ? "has-curve" : "is-extended"
      )}
    >
      <motion.div
        initial={false}
        animate={showMore ? "visible" : "hidden"}
        variants={{
          hidden: { 
            y: 220, // Slide completely off-screen below navbar
            opacity: 0,
            transition: {
              type: "spring",
              stiffness: 450,
              damping: 38
            }
          },
          visible: { 
            y: 0,
            opacity: 1,
            transition: {
              type: "spring",
              stiffness: 380,
              damping: 32,
              mass: 0.8,
              staggerChildren: 0.04,
              delayChildren: 0.02
            }
          }
        }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 220 }}
        dragElastic={{ top: 0, bottom: 0.4 }}
        dragSnapToOrigin={true}
        onDrag={(event, info) => {
          if (info.offset.y > 5) {
            setIsDraggedDown(true);
          } else {
            setIsDraggedDown(false);
          }
        }}
        onDragEnd={(event, info) => {
          setIsDraggedDown(false);
          if (info.offset.y > 60 || info.velocity.y > 150) {
            setShowMore(false);
          }
        }}
        className={cn(
          "absolute bottom-0 left-0 right-0 w-full overflow-hidden touch-none z-[10] mobile-bottom-nav-drawer",
          !showMore && "pointer-events-none"
        )}
      >
        {/* Sleek iOS-Style Center Handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20" />
        
        <div className="relative grid grid-cols-5 gap-1.5 px-2 py-4 border-b border-white/10">
          {extraTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname?.startsWith(tab.href);
            return (
              <motion.div 
                key={tab.href} 
                variants={{
                  hidden: { opacity: 0, y: 15, scale: 0.85, transition: { duration: 0.15 } },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 350, damping: 20 } }
                }}
              >
                <Link
                  href={tab.href}
                  className={cn(
                    "flex flex-col items-center gap-1.5 transition-all active:scale-95", 
                    isActive ? "text-[color:var(--shell-accent)]" : "text-slate-400"
                  )}
                  onClick={() => setShowMore(false)}
                >
                  <div className={cn(
                    "grid h-11 w-11 place-items-center rounded-2xl border transition-all shadow-md active:scale-90", 
                    isActive 
                      ? "border-[color:var(--shell-accent-soft)] bg-gradient-to-br from-[color:var(--shell-accent)]/25 to-[color:var(--shell-accent)]/5 shadow-glow" 
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  )}>
                    <Icon 
                      size={18} 
                      className={cn(
                        "transition-transform",
                        isActive && "text-[color:var(--shell-accent)] drop-shadow-[0_0_6px_var(--shell-accent-soft)]"
                      )} 
                    />
                  </div>
                  <span className="text-[8px] font-bold uppercase tracking-tight">{tab.label.split(" ")[0]}</span>
                </Link>
              </motion.div>
            );
          })}

          {/* Sleek Visual Connection Anchor Bridge */}
          <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2">
            <div className="h-[3px] w-8 rounded-full bg-[color:var(--shell-accent)] shadow-glow animate-pulse" style={{ animationDuration: "3s" }} />
          </div>
        </div>

        {/* Extra spacing at the bottom of the drawer to cover the tab bar area */}
        <div style={{ height: "calc(4.2rem + env(safe-area-inset-bottom))" }} />
      </motion.div>

      <div className="mobile-bottom-nav-inner-grid relative z-[20] bg-transparent">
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
            <div className={cn(
              "mobile-nav-item-icon-center transition-all duration-300",
              showMore ? "scale-105 border-[color:var(--shell-accent)]/80 shadow-[0_0_8px_var(--shell-accent-soft)]" : ""
            )}>
              <motion.div
                animate={{ rotate: showMore ? 45 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Library size={22} strokeWidth={2.5} />
              </motion.div>
            </div>
            <span>Work</span>
          </button>
        </div>

        {rightTabs.map(renderTab)}
      </div>
    </motion.nav>
  );
}
