"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, BookOpen, Code2, HelpCircle, Lock } from "lucide-react";
import { CourseProgressRing } from "./course-progress-ring";
import type { CourseModule } from "@/lib/content";

interface CourseSidebarProps {
  modules: CourseModule[];
  courseSlug: string;
  activeModule: number;
  activeLesson: number;
  completedLessons: Set<string>;
  totalLessons: number;
  onSelectLesson: (moduleIndex: number, lessonIndex: number) => void;
  isEnrolled: boolean;
  isFree: boolean;
  isAdmin?: boolean;
  isDarkMode?: boolean;
}

const typeIcons: Record<string, typeof BookOpen> = {
  theory: BookOpen,
  practice: Code2,
  quiz: HelpCircle,
};

export function CourseSidebar({
  modules,
  courseSlug,
  activeModule,
  activeLesson,
  completedLessons,
  totalLessons,
  onSelectLesson,
  isEnrolled,
  isFree,
  isAdmin = false,
  isDarkMode = false,
}: CourseSidebarProps) {
  const [expandedModules, setExpandedModules] = useState<Set<number>>(() => new Set([activeModule]));
  const completedCount = completedLessons.size;
  const percent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const toggleModule = (idx: number) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <aside className={`w-full md:w-80 lg:w-[340px] shrink-0 flex flex-col overflow-y-auto h-full shadow-sm transition-colors duration-300 ${
      isDarkMode ? "bg-[color:var(--shell-bg)]/95 border-r border-[color:var(--shell-accent-soft)]/40" : "bg-white border-r border-slate-200/80"
    }`}>
      {/* Progress Header */}
      <div className={`p-5 border-b transition-colors duration-300 ${
        isDarkMode ? "border-[color:var(--shell-accent-soft)]/40 bg-[color:var(--shell-accent-bg)]/20" : "border-slate-100 bg-[color:var(--shell-accent-bg)]/5"
      }`}>
        <div className="flex items-center gap-4">
          <CourseProgressRing percent={percent} size={56} strokeWidth={5} />
          <div>
            <p className={`text-sm font-black transition-colors ${isDarkMode ? "text-white" : "text-slate-800"}`}>
              {percent}% Complete
            </p>
            <p className={`text-[11px] mt-0.5 transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              {completedCount} of {totalLessons} lessons
            </p>
          </div>
        </div>

        {/* Mini progress bar */}
        <div className={`mt-4 h-2 rounded-full overflow-hidden border transition-colors ${
          isDarkMode ? "bg-[color:var(--shell-accent-bg)] border-[color:var(--shell-accent-soft)]/20" : "bg-slate-100 border-slate-200/30"
        }`}>
          <motion.div
            className="h-full rounded-full bg-[color:var(--shell-accent)] shadow-[0_0_10px_var(--shell-accent-soft)]"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Module List */}
      <div className={`flex-1 overflow-y-auto py-2 transition-colors duration-300 ${
        isDarkMode ? "bg-[color:var(--shell-bg)]/60" : "bg-white"
      }`}>
        {modules.map((module, mIdx) => {
          const isExpanded = expandedModules.has(mIdx);
          const moduleLessonsCompleted = module.lessons.filter(
            (_, lIdx) => completedLessons.has(`${courseSlug}_${mIdx}_${lIdx}`)
          ).length;
          const moduleComplete = moduleLessonsCompleted === module.lessons.length;

          // Check if all previous modules are complete
          let allPrevCompleted = true;
          for (let prevIdx = 0; prevIdx < mIdx; prevIdx++) {
            const prevLessonsCount = modules[prevIdx].lessons.length;
            const prevCompletedCount = modules[prevIdx].lessons.filter(
              (_, lIdx) => completedLessons.has(`${courseSlug}_${prevIdx}_${lIdx}`)
            ).length;
            if (prevCompletedCount < prevLessonsCount) {
              allPrevCompleted = false;
              break;
            }
          }

          const isModuleLocked = !isAdmin && ((!isFree && mIdx > 0) || (mIdx > 0 && !allPrevCompleted));

          const getBadgeStyle = () => {
            if (isModuleLocked) {
              return isDarkMode
                ? "bg-slate-950/40 border-slate-800 text-slate-600"
                : "bg-slate-150 border-slate-200 text-slate-400";
            }
            if (moduleComplete) {
              return isDarkMode 
                ? "bg-[#0c392b] border-[#106c50] text-[#34d399]" 
                : "bg-emerald-50 border-emerald-200 text-emerald-600";
            }
            if (mIdx === activeModule) {
              return "bg-[color:var(--shell-accent-bg)] border border-[color:var(--shell-accent-soft)] text-[color:var(--shell-accent)] shadow-sm";
            }
            return isDarkMode
              ? "bg-[color:var(--shell-accent-bg)]/10 border border-[color:var(--shell-accent-soft)]/20 text-slate-500"
              : "bg-slate-50 border border-slate-200 text-slate-400";
          };

          return (
            <div key={mIdx} className={`border-b transition-colors ${isDarkMode ? "border-[color:var(--shell-accent-soft)]/10" : "border-slate-100"}`}>
              {/* Module Header */}
              <button
                onClick={() => toggleModule(mIdx)}
                className={`w-full flex items-center gap-3 px-5 py-4 text-left transition-colors ${
                  isDarkMode ? "hover:bg-[color:var(--shell-accent-bg)]/20" : "hover:bg-slate-50/50"
                }`}
              >
                <div className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-extrabold shrink-0 border transition-all ${getBadgeStyle()}`}>
                  {isModuleLocked ? <Lock size={11} /> : (moduleComplete ? <Check size={14} /> : mIdx + 1)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[13px] font-extrabold truncate transition-colors ${
                    isModuleLocked
                      ? (isDarkMode ? "text-slate-550" : "text-slate-400")
                      : mIdx === activeModule 
                      ? "text-[color:var(--shell-accent)] font-black" 
                      : (isDarkMode ? "text-slate-300" : "text-slate-700")
                  }`}>
                    {module.title}
                    {isModuleLocked && (
                      <span className="ml-1.5 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-white/5 text-slate-400 dark:text-slate-550">
                        Locked
                      </span>
                    )}
                  </p>
                  <p className={`text-[10px] mt-0.5 font-bold transition-colors ${
                    isDarkMode ? "text-slate-550" : "text-slate-400"
                  }`}>
                    {moduleLessonsCompleted}/{module.lessons.length} lessons
                  </p>
                </div>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown size={14} className={isDarkMode ? "text-slate-600" : "text-slate-400"} />
                </motion.div>
              </button>

              {/* Lessons */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={`overflow-hidden transition-colors duration-300 ${
                      isDarkMode ? "bg-[color:var(--shell-accent-bg)]/10" : "bg-[#fafafb]/50"
                    }`}
                  >
                    <div className="pb-2">
                      {module.lessons.map((lesson, lIdx) => {
                        const isActive = mIdx === activeModule && lIdx === activeLesson;
                        const isComplete = completedLessons.has(`${courseSlug}_${mIdx}_${lIdx}`);
                        const Icon = typeIcons[lesson.type] || BookOpen;
                        const isLessonLocked = isModuleLocked;

                        const getLessonBtnStyle = () => {
                          if (isActive) {
                            return "bg-[color:var(--shell-accent-bg)]/35 border-l-4 border-[color:var(--shell-accent)] pl-[44px]";
                          }
                          return isDarkMode
                            ? "hover:bg-[color:var(--shell-accent-bg)]/15 border-l-4 border-transparent pl-[44px]"
                            : "hover:bg-slate-100/30 border-l-4 border-transparent pl-[44px]";
                        };

                        const getIconBoxStyle = () => {
                          if (isLessonLocked) {
                            return isDarkMode
                              ? "bg-slate-900/50 border-white/5 text-slate-650"
                              : "bg-slate-100 border-slate-200 text-slate-400";
                          }
                          if (isComplete) {
                            return isDarkMode 
                              ? "bg-[#0c392b] border-[#106c50] text-[#34d399]" 
                              : "bg-emerald-50 border-emerald-200 text-emerald-600";
                          }
                          if (isActive) {
                            return "bg-[color:var(--shell-accent-bg)] border border-[color:var(--shell-accent-soft)] text-[color:var(--shell-accent)]";
                          }
                          return isDarkMode
                            ? "bg-[color:var(--shell-bg)] border border-[color:var(--shell-accent-soft)]/20 text-slate-600 group-hover:bg-[color:var(--shell-accent-bg)]/30 group-hover:text-slate-400 transition-colors"
                            : "bg-slate-100 border-slate-200 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-500 transition-colors";
                        };

                        const getLessonTitleStyle = () => {
                          if (isLessonLocked) {
                            return isDarkMode
                              ? "text-slate-550 font-medium"
                              : "text-slate-400 font-medium";
                          }
                          if (isActive) {
                            return "text-[color:var(--shell-accent)] font-extrabold";
                          }
                          if (isComplete) {
                            return isDarkMode 
                              ? "text-slate-500 font-medium line-through decoration-slate-700" 
                              : "text-slate-400 font-medium line-through decoration-slate-300";
                          }
                          return isDarkMode 
                            ? "text-slate-300 font-medium group-hover:text-slate-100" 
                            : "text-slate-600 font-medium group-hover:text-slate-800";
                        };

                        return (
                          <button
                            key={lIdx}
                            onClick={() => {
                              if (isEnrolled && !isLessonLocked) onSelectLesson(mIdx, lIdx);
                            }}
                            disabled={!isEnrolled || isLessonLocked}
                            className={`w-full flex items-center gap-3 pl-12 pr-5 py-3 text-left transition-all duration-200 group ${getLessonBtnStyle()} ${
                              (!isEnrolled || isLessonLocked) ? "opacity-45 cursor-not-allowed" : "cursor-pointer"
                            }`}
                          >
                            <div className={`flex h-5 w-5 items-center justify-center rounded-md shrink-0 border transition-colors ${getIconBoxStyle()}`}>
                              {isLessonLocked ? (
                                <Lock size={9} />
                              ) : !isEnrolled ? (
                                <Lock size={9} />
                              ) : isComplete ? (
                                <Check size={10} />
                              ) : (
                                <Icon size={10} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-[12px] truncate transition-colors ${getLessonTitleStyle()}`}>
                                {lesson.title}
                              </p>
                            </div>
                            <span className={`text-[9px] font-bold shrink-0 transition-colors ${
                              isDarkMode ? "text-slate-600" : "text-slate-400"
                            }`}>{lesson.estimatedMinutes}m</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
