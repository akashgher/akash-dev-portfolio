"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, CheckCircle, ShieldAlert, Award, ExternalLink, X } from "lucide-react";
import { DemoImage } from "@/components/media";
import type { LabExperiment, Course } from "@/lib/content";
import { freeResources } from "./labs-page-client";
import { skyDB } from "@/lib/idb";
import { createClient } from "@/lib/supabase/client";
import { CourseCardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { LazyCard } from "@/components/ui/lazy-card";

type TabKey = "experiments" | "webapps" | "courses" | "resources";

interface CarouselItem {
  id: string;
  title: string;
  summary: string;
  image?: string;
  focus: string;
  status: string;
  tags: string[];
  url?: string;
  slug?: string;
  isFree?: boolean;
}

const categories: { id: TabKey; label: string }[] = [
  { id: "experiments", label: "Web Demos" },
  { id: "webapps", label: "Web Apps" },
  { id: "courses", label: "Courses & Learning" },
  { id: "resources", label: "Resources" },
];

function getItemTilt(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const angle = (hash % 44) / 10;
  return Math.abs(angle) < 0.5 ? (angle < 0 ? -0.8 : 0.8) : angle;
}

const containerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.03,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.015,
      staggerDirection: -1 as const,
    },
  },
};

const cardVariants = {
  initial: (tiltAngle: number) => ({
    opacity: 0,
    scale: 0.9,
    rotate: tiltAngle,
    rotateY: 90,
    y: 0,
  }),
  animate: (tiltAngle: number) => ({
    opacity: 1,
    scale: 1,
    rotate: tiltAngle,
    rotateY: 0,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 280,
      damping: 24,
      mass: 0.6,
    },
  }),
  exit: (tiltAngle: number) => ({
    opacity: 0,
    scale: 0.9,
    rotate: tiltAngle,
    rotateY: -90,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 26,
      mass: 0.6,
    },
  }),
  hover: {
    y: -6,
    rotate: 0,
    zIndex: 20,
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 30,
    },
  },
};

export function NewLabsUi({
  labs,
  courses,
  onLoadCourses,
}: {
  labs: LabExperiment[];
  courses: Course[];
  onLoadCourses?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("experiments");
  const containerRef = useRef<HTMLDivElement>(null);

  // Trigger courses load if the user selects the courses tab
  useEffect(() => {
    if (activeTab === "courses" && onLoadCourses) {
      onLoadCourses();
    }
  }, [activeTab, onLoadCourses]);
  
  // Verification states
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyId, setVerifyId] = useState("");
  const [verificationResult, setVerificationResult] = useState<{
    found: boolean;
    searched: boolean;
    enrollment?: any;
    course?: Course;
  }>({ found: false, searched: false });

  // Lookup Certificate ID in IDB and Supabase
  const handleVerifyId = async (idToSearch?: string) => {
    const searchId = (idToSearch !== undefined ? idToSearch : verifyId).trim();
    if (!searchId) return;

    try {
      // 1. Try local IndexedDB lookup
      const enrollments = await skyDB.getEnrollments();
      let match = enrollments.find(
        (e) => e.certificateId?.toLowerCase() === searchId.toLowerCase()
      );

      // 2. Try Supabase cloud lookup if not found locally
      if (!match) {
        const supabase = createClient();
        if (supabase) {
          const { data: remoteData, error } = await supabase
            .from("user_workspace_data")
            .select("data")
            .eq("store_name", "course_enrollments");

          if (!error && remoteData) {
            match = remoteData
              .map((r: any) => r.data)
              .find((e: any) => e?.certificateId?.toLowerCase() === searchId.toLowerCase());
          }
        }
      }

      if (match) {
        const matchingCourse = courses.find((c) => c.slug === match.courseSlug);
        setVerificationResult({
          found: true,
          searched: true,
          enrollment: match,
          course: matchingCourse,
        });
      } else {
        setVerificationResult({
          found: false,
          searched: true,
        });
      }
    } catch (e) {
      console.error("Verification failed:", e);
      setVerificationResult({ found: false, searched: true });
    }
  };

  // Check query parameter `verify` on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qVerify = params.get("verify");
      if (qVerify) {
        setActiveTab("courses");
        setVerifyId(qVerify);
        setShowVerifyModal(true);
        handleVerifyId(qVerify);
      }
    }
  }, [courses]);

  // Map data sources based on active tab
  const getItems = (): CarouselItem[] => {
    switch (activeTab) {
      case "experiments": {
        const featuredLabs = labs.filter((l) => l.category === "featured");
        const aiLabs = labs.filter((l) => l.category === "ai");
        return [...featuredLabs, ...aiLabs].map((lab) => ({
          id: lab.slug,
          slug: lab.slug,
          title: lab.title,
          summary: lab.summary,
          image: lab.image,
          focus: lab.focus || "Simulation",
          status: lab.status || "Interactive",
          tags: lab.tags || [],
        }));
      }
      case "webapps": {
        const webappLabs = labs.filter((l) => l.category === "webapp");
        return webappLabs.map((lab) => ({
          id: lab.slug,
          slug: lab.slug,
          title: lab.title,
          summary: lab.summary,
          image: lab.image,
          focus: lab.focus || "Web App",
          status: lab.status || "Tool",
          tags: lab.tags || [],
        }));
      }
      case "courses": {
        return courses.map((course) => ({
          id: course.slug,
          slug: course.slug,
          title: course.title,
          summary: course.description,
          image: course.image,
          focus: `${course.duration} • ${course.modules} Modules`,
          status: course.level,
          tags: course.tags || [],
          url: `/labs/course/${course.slug}`,
          isFree: course.isFree,
        }));
      }
      case "resources": {
        return freeResources.map((res) => ({
          id: res.url,
          title: res.title,
          summary: `Curated learning link and reference material from ${res.source}.`,
          image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80",
          focus: res.source,
          status: res.type.toUpperCase(),
          tags: [res.type, "free", "docs"],
          url: res.url,
        }));
      }
      default:
        return [];
    }
  };

  const items = getItems();

  const getHoverStyles = () => {
    switch (activeTab) {
      case "experiments":
        return "hover:border-purple-400/60 dark:hover:border-[#bca8ff]/40 hover:shadow-[0_0_30px_rgba(188,168,255,0.25)]";
      case "webapps":
        return "hover:border-emerald-400/60 dark:hover:border-[#79e5c3]/40 hover:shadow-[0_0_30px_rgba(121,229,195,0.25)]";
      case "courses":
        return "hover:border-pink-400/60 dark:hover:border-[#e879f9]/40 hover:shadow-[0_0_30px_rgba(232,121,249,0.25)]";
      case "resources":
        return "hover:border-sky-400/60 dark:hover:border-[#7fd4ff]/40 hover:shadow-[0_0_30px_rgba(127,212,255,0.25)]";
      default:
        return "hover:border-slate-400/50 dark:hover:border-white/20 hover:shadow-lg";
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (containerRef.current) {
      const scrollAmount = 380;
      containerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="relative w-full overflow-hidden px-4 py-8 md:py-16">
      {/* Fluid background shapes */}
      <div className="absolute left-[-10%] top-[20%] w-[450px] h-[450px] rounded-full bg-blue-500/25 dark:bg-blue-600/10 blur-[90px] pointer-events-none z-0" />
      <div className="absolute right-[-5%] top-[10%] w-[500px] h-[500px] rounded-full bg-emerald-400/25 dark:bg-emerald-500/10 blur-[110px] pointer-events-none z-0" />

      <div className="relative z-10 site-container flex flex-col items-center">
        {/* Title Section */}
        <div className="text-center max-w-3xl mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl font-black tracking-[-0.05em] text-slate-900 dark:text-white leading-tight"
          >
            Be the first to <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-emerald-400">experiment</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-6 text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-relaxed text-pretty"
          >
            Discover interactive prototypes, technical simulations, and next-generation creative tools.
          </motion.p>
        </div>

        {/* Carousel Slider */}
        <div className="relative w-full max-w-7xl">
          <div
            ref={containerRef}
            className="flex gap-6 overflow-x-auto scrollbar-none py-12 px-6 snap-x snap-mandatory scroll-smooth"
            style={{ WebkitOverflowScrolling: "touch", perspective: 1400 }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={containerVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex gap-6 w-full"
                style={{ transformStyle: "preserve-3d" }}
              >
                {items.length === 0 && activeTab === "courses" ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div 
                      key={`skeleton-${idx}`} 
                      className="flex-none w-[310px] md:w-[350px] h-[520px] rounded-[2.25rem] bg-white/[0.02] dark:bg-slate-900/30 border border-slate-200/80 dark:border-white/10 p-6 flex flex-col justify-between animate-pulse snap-center shrink-0"
                    >
                      <div className="relative h-[250px] w-full bg-slate-100 dark:bg-slate-950 rounded-[1.5rem]" />
                      <div className="flex-1 pt-6 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="h-4 w-20 bg-slate-200/10 dark:bg-white/5 rounded-full" />
                          <div className="h-7 w-3/4 bg-slate-200/10 dark:bg-white/5 rounded-md" />
                          <div className="h-16 w-full bg-slate-200/10 dark:bg-white/5 rounded-md" />
                        </div>
                        <div className="h-5 w-24 bg-slate-200/10 dark:bg-white/5 rounded-full pt-4 border-t border-slate-100 dark:border-white/5" />
                      </div>
                    </div>
                  ))
                                ) : (
                  items.map((item) => {
                    const tiltAngle = getItemTilt(item.id);
                    const isLink = Boolean(item.url);

                    const skeletonElement = (
                      <div className="flex flex-col h-[520px] rounded-[2.25rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 p-6 justify-between select-none pointer-events-none">
                        <div className="relative h-[250px] w-full bg-slate-100 dark:bg-slate-950 rounded-[1.5rem] overflow-hidden">
                          <Skeleton className="h-full w-full rounded-none" />
                        </div>
                        <div className="flex-1 pt-6 flex flex-col justify-between space-y-4">
                          <div className="space-y-3">
                            <Skeleton className="h-4 w-20 rounded-full" />
                            <Skeleton className="h-7 w-3/4" />
                            <div className="space-y-2">
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-4 w-5/6" />
                            </div>
                          </div>
                          <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                            <Skeleton className="h-4 w-24 rounded-full" />
                          </div>
                        </div>
                      </div>
                    );

                    const cardInnerElement = (
                      <LazyCard skeleton={skeletonElement}>
                        <div className={`flex flex-col h-[520px] rounded-[2.25rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-[0_15px_45px_rgba(0,0,0,0.06)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden subpixel-antialiased [backface-visibility:hidden] transition-all duration-300 ${getHoverStyles()}`}>
                          {/* Image Area */}
                          <div className="relative h-[250px] w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                            <DemoImage
                              src={item.image || ""}
                              alt={item.title}
                              tone="cosmos"
                              className="h-full w-full object-cover"
                            />
                            {/* Status/Run label */}
                            {item.status && (
                              <div className="absolute top-4 right-4 rounded-full bg-white/95 dark:bg-black/70 px-3 py-1.5 text-[9px] font-extrabold text-slate-800 dark:text-white border border-slate-200/50 dark:border-white/10 shadow-sm uppercase tracking-[0.15em] backdrop-blur-sm">
                                {item.status}
                              </div>
                            )}

                            {/* Pricing badge */}
                            {item.isFree !== undefined && (
                              <div className={`absolute top-4 left-4 rounded-md px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-slate-950 shadow-md
                                ${item.isFree
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                                }`}
                              >
                                {item.isFree ? "Free" : "Paid - Preview"}
                              </div>
                            )}

                            {/* Interactive floating badges */}
                            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-1.5 pointer-events-none">
                              {item.tags?.slice(0, 3).map((tag, tIdx) => (
                                <span
                                  key={`${tag}-${tIdx}`}
                                  className={`rounded-full px-2.5 py-1 text-[9px] font-bold border backdrop-blur-md transition-all duration-300
                                    ${tIdx % 3 === 0
                                      ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                                      : tIdx % 3 === 1
                                      ? "bg-sky-500/10 border-sky-500/30 text-sky-600 dark:text-sky-400"
                                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                                    }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Content Area */}
                          <div className="flex flex-col flex-1 p-6 justify-between bg-white dark:bg-slate-900/40">
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-purple-600 dark:text-[#bca8ff]">
                                  {item.focus}
                                </span>
                              </div>
                              <h3 className="text-xl font-black tracking-[-0.03em] text-slate-900 dark:text-white leading-tight line-clamp-2">
                                {item.title}
                              </h3>
                              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-4">
                                {item.summary}
                              </p>
                            </div>

                            {/* Interactive Link */}
                            <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                              <span className="inline-flex items-center text-xs font-bold text-slate-900 dark:text-white group-hover:translate-x-1 transition-transform">
                                {isLink ? "Start Learning" : "Try It Now"}{" "}
                                <span className="ml-1 text-purple-500">→</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </LazyCard>
                    );

                    if (isLink) {
                      return (
                        <motion.a
                          key={item.id}
                          href={item.url}
                          target={item.url?.startsWith("/") ? undefined : "_blank"}
                          rel={item.url?.startsWith("/") ? undefined : "noopener noreferrer"}
                          custom={tiltAngle}
                          variants={cardVariants}
                          whileHover="hover"
                          className="flex-none w-[310px] md:w-[350px] snap-center shrink-0 relative z-10 origin-center cursor-pointer block"
                          style={{ transformStyle: "preserve-3d" }}
                        >
                          {cardInnerElement}
                        </motion.a>
                      );
                    }

                    return (
                      <motion.div
                        key={item.id}
                        custom={tiltAngle}
                        variants={cardVariants}
                        whileHover="hover"
                        className="flex-none w-[310px] md:w-[350px] snap-center shrink-0 relative z-10 origin-center cursor-pointer"
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        {cardInnerElement}
                      </motion.div>
                    );
                  })
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Carousel controls with integrated verify option */}
        <div className="flex gap-4 mt-6 items-center">
          <button
            onClick={() => scroll("left")}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] active:scale-95 transition-all shadow-sm shrink-0"
          >
            <ChevronLeft size={20} />
          </button>

          {activeTab === "courses" && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowVerifyModal(true)}
              className="rounded-full px-6 py-3 text-xs font-black uppercase tracking-wider border border-purple-500/30 dark:border-purple-400/20 bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 active:scale-95 transition-all shadow-sm shrink-0 flex items-center gap-1.5"
            >
              <Award size={14} className="text-purple-600 dark:text-purple-400" />
              Verify Certificate
            </motion.button>
          )}

          <button
            onClick={() => scroll("right")}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] active:scale-95 transition-all shadow-sm shrink-0"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Section Navigation Category Pills */}
        <div className="mt-12 flex flex-wrap justify-center gap-2.5 max-w-xl">
          {categories.map((cat) => {
            const active = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`relative rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-300 border
                  ${active
                    ? "bg-slate-800 dark:bg-white/15 text-white border-slate-800 dark:border-white/20 shadow-sm"
                    : "bg-slate-100 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 border-slate-200/50 dark:border-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.06] hover:text-slate-800 dark:hover:text-white"}`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Verification Dialog Modal (Only opens inside Courses context) */}
      <AnimatePresence>
        {showVerifyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVerifyModal(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2.25rem] p-6 md:p-8 shadow-2xl z-10 text-left"
            >
              {/* Close button */}
              <button
                onClick={() => setShowVerifyModal(false)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
              >
                <X size={16} />
              </button>

              <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2.5">
                <Award className="text-purple-600 dark:text-purple-400" size={24} />
                Certificate Verification Portal
              </h2>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-semibold">
                Validate graduation and credential records from Akash Interactive Labs. Paste the unique Certificate ID.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVerifyId();
                }}
                className="mt-6 flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={verifyId}
                  onChange={(e) => setVerifyId(e.target.value)}
                  placeholder="e.g. SKY-CERT-REAC-XXXX"
                  className="flex-1 px-4 py-3 text-sm rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950 focus:bg-white dark:focus:bg-black text-slate-800 dark:text-white font-extrabold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-mono"
                />
                <button
                  type="submit"
                  className="rounded-2xl bg-purple-600 hover:bg-purple-700 px-6 py-3 text-xs font-black uppercase tracking-wider text-white shadow-md shadow-purple-600/25 active:scale-95 transition-all"
                >
                  Verify
                </button>
              </form>

              {/* Results display inside modal */}
              <AnimatePresence mode="wait">
                {verificationResult.searched && (
                  <motion.div
                    key={verificationResult.found ? "found" : "not-found"}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="mt-6 overflow-y-auto max-h-[300px] pr-1"
                  >
                    {verificationResult.found ? (
                      <div className="border border-emerald-500/30 bg-emerald-500/5 rounded-2xl p-5 text-left">
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black text-xs mb-3 border-b border-emerald-500/10 pb-2">
                          <CheckCircle size={16} />
                          VERIFIED SECURE & ORIGINAL
                        </div>

                        <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                          <div className="grid grid-cols-2 py-1 border-b border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 font-bold">Student Name:</span>
                            <span className="font-extrabold text-slate-800 dark:text-white text-right">
                              {verificationResult.enrollment?.userName}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 py-1 border-b border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 font-bold">Course Title:</span>
                            <span className="font-extrabold text-slate-800 dark:text-white text-right">
                              {verificationResult.course?.title || "Educational Module"}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 py-1 border-b border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 font-bold">Certificate ID:</span>
                            <span className="font-mono font-extrabold text-purple-600 dark:text-purple-400 text-right select-all">
                              {verificationResult.enrollment?.certificateId}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 py-1 border-b border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 font-bold">Course ID:</span>
                            <span className="font-mono font-extrabold text-slate-800 dark:text-white text-right">
                              {verificationResult.enrollment?.courseSlug}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 py-1">
                            <span className="text-slate-400 font-bold">Completion Date:</span>
                            <span className="font-extrabold text-slate-800 dark:text-white text-right">
                              {verificationResult.enrollment?.completedAt
                                ? new Date(verificationResult.enrollment.completedAt).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "Not Yet Completed"}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-white/5 flex justify-end">
                          <a
                            href={`/labs/course/${verificationResult.enrollment?.courseSlug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-black text-purple-600 dark:text-purple-400 hover:underline"
                          >
                            View Course Page <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-red-500/35 bg-red-500/5 rounded-2xl p-4 text-left flex gap-3">
                        <ShieldAlert className="text-red-500 shrink-0 mt-0.5" size={18} />
                        <div>
                          <h4 className="text-xs font-black text-red-600 dark:text-red-400">Certification Not Found</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-semibold">
                            The Certificate ID you provided does not match any authenticated completion records in this database.
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
