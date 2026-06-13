"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  GraduationCap,
  Menu,
  X,
  Clock,
  Layers,
  Sparkles,
  User,
  Sun,
  Moon,
  Palette,
  Lock,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";
import { skyDB } from "@/lib/idb";
import { useSession } from "next-auth/react";
import { createClient } from "@/lib/supabase/client";
import { CourseSidebar } from "./course-sidebar";
import { LessonContent } from "./lesson-content";
import { CourseCertificate } from "./course-certificate";
import type { Course } from "@/lib/content";
import {
  persistThemeMode,
  readThemeModeFromStorage,
  type ThemeMode,
} from "@/lib/theme-preference";

const levelColors: Record<string, string> = {
  Beginner: "#10b981", // Emerald
  Intermediate: "#0284c7", // Sky/Blue
  Advanced: "#8b5cf6", // Violet/Purple
};

const vibeThemes = [
  { id: "fiesta", dotColor: "bg-rose-500" },
  { id: "cosmos", dotColor: "bg-indigo-500" },
  { id: "earth", dotColor: "bg-emerald-600" },
  { id: "aurora", dotColor: "bg-teal-400" },
  { id: "studio", dotColor: "bg-purple-600" },
  { id: "market", dotColor: "bg-amber-500" },
  { id: "paper", dotColor: "bg-stone-400" },
  { id: "doodle", dotColor: "bg-slate-700" },
  { id: "neon", dotColor: "bg-pink-500" },
  { id: "amethyst", dotColor: "bg-fuchsia-500" },
];

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

function parseQuizQuestions(content: string): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const lines = content.split("\n");
  
  let currentQuestion: string | null = null;
  let currentOptions: string[] = [];
  let correctIndex = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const qMatch = line.match(/^\*\*(?:Q\d*:?|Question\d*:?|Quiz\d*:?)\s*(.+?)\*\*$/i) || 
                   line.match(/^\*\*(.+?\?)\*\*$/);
                   
    if (qMatch) {
      if (currentQuestion && currentOptions.length >= 2) {
        questions.push({
          question: currentQuestion,
          options: currentOptions,
          correctIndex: correctIndex >= 0 ? correctIndex : 0,
        });
      }
      currentQuestion = qMatch[1].trim();
      currentOptions = [];
      correctIndex = -1;
    } else if (currentQuestion && (line.startsWith("- A)") || line.startsWith("- B)") || line.startsWith("- C)") || line.startsWith("- D)") || line.startsWith("- "))) {
      const isCorrect = line.includes("✓") || line.includes("✔️") || line.includes("[x]");
      const optionText = line
        .replace(/^- [A-D]\)\s*/i, "")
        .replace(/^- \[[x ]\]\s*/i, "")
        .replace(/^- \s*/, "")
        .replace(/✓/g, "")
        .trim();
      
      currentOptions.push(optionText);
      if (isCorrect) {
        correctIndex = currentOptions.length - 1;
      }
    }
  }
  
  if (currentQuestion && currentOptions.length >= 2) {
    questions.push({
      question: currentQuestion,
      options: currentOptions,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
    });
  }
  
  return questions;
}

function getFallbackQuestion(chapterTitle: string, lessonTitle: string): QuizQuestion {
  return {
    question: `Which of the following statements is correct regarding the core topic "${lessonTitle}" in the module "${chapterTitle}"?`,
    options: [
      "The concepts discussed are outdated and should not be used in modern production environments.",
      "The patterns presented are industry-standard and critical for building scalable, high-performance web applications.",
      "These features are only designed for testing and should never be deployed.",
      "There is no practical benefit to using these patterns in real-world projects."
    ],
    correctIndex: 1
  };
}

function ChapterQuizBox({
  lesson,
  activeModule,
  activeLesson,
  isComplete,
  onSuccess,
  isDarkMode,
  chapterTitle,
}: {
  lesson: any;
  activeModule: number;
  activeLesson: number;
  isComplete: boolean;
  onSuccess: () => void;
  isDarkMode: boolean;
  chapterTitle: string;
}) {
  const questions = useMemo(() => {
    const parsed = parseQuizQuestions(lesson.content);
    if (parsed.length > 0) return parsed;
    return [getFallbackQuestion(chapterTitle, lesson.title)];
  }, [lesson.content, lesson.title, chapterTitle]);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);

  // Reset state on lesson change
  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(0);
    setShowFeedback(false);
  }, [activeModule, activeLesson]);

  const handleSelectOption = (qIdx: number, oIdx: number) => {
    if (submitted && isComplete) return; // cannot change after correct submission
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
    setShowFeedback(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if all questions have been answered
    if (Object.keys(selectedAnswers).length < questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    let correctCount = 0;
    questions.forEach((q, qIdx) => {
      if (selectedAnswers[qIdx] === q.correctIndex) {
        correctCount++;
      }
    });

    setScore(correctCount);
    setSubmitted(true);
    setShowFeedback(true);

    if (correctCount === questions.length) {
      // Successfully answered all questions!
      if (!isComplete) {
        onSuccess(); // mark the lesson as completed
      }
    }
  };

  if (isComplete) {
    return (
      <div className={`p-6 rounded-2xl border ${
        isDarkMode 
          ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-400" 
          : "bg-emerald-50 border-emerald-200 text-emerald-700"
      }`}>
        <h3 className="text-md font-black flex items-center gap-2 mb-2">
          <CheckCircle2 size={20} className="text-emerald-500" />
          Unit Quiz Completed Successfully!
        </h3>
        <p className="text-xs font-semibold leading-relaxed">
          You have successfully answered the review questions. The next unit is now unlocked and accessible.
        </p>
      </div>
    );
  }

  return (
    <div className={`p-6 md:p-8 rounded-2xl border transition-all duration-300 ${
      isDarkMode 
        ? "bg-slate-900/40 border-purple-500/25" 
        : "bg-slate-50 border-slate-200"
    }`}>
      <h3 className={`text-lg font-black mb-1 transition-colors flex items-center gap-2 ${
        isDarkMode ? "text-white" : "text-slate-800"
      }`}>
        <HelpCircle size={20} className="text-purple-500" />
        Unit Review Quiz
      </h3>
      <p className="text-xs text-slate-400 font-semibold mb-6">
        Answer the following question(s) correctly to complete this unit and unlock the next chapter.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {questions.map((q, qIdx) => (
          <div key={qIdx} className="space-y-3">
            <h4 className={`text-sm font-extrabold ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
              {qIdx + 1}. {q.question}
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {q.options.map((option, oIdx) => {
                const isSelected = selectedAnswers[qIdx] === oIdx;
                const isCorrect = oIdx === q.correctIndex;
                const showCorrect = submitted && showFeedback && isCorrect;
                const showIncorrect = submitted && showFeedback && isSelected && !isCorrect;

                const getOptionStyle = () => {
                  if (showCorrect) {
                    return isDarkMode 
                      ? "bg-emerald-950/35 border-emerald-500 text-emerald-400" 
                      : "bg-emerald-50 border-emerald-300 text-emerald-700";
                  }
                  if (showIncorrect) {
                    return isDarkMode 
                      ? "bg-red-950/35 border-red-500 text-red-400" 
                      : "bg-red-50 border-red-300 text-red-700";
                  }
                  if (isSelected) {
                    return isDarkMode 
                      ? "bg-purple-950/30 border-purple-500 text-purple-400" 
                      : "bg-purple-50 border-purple-300 text-purple-700";
                  }
                  return isDarkMode 
                    ? "bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-300" 
                    : "bg-white border-slate-200 hover:border-slate-300 text-slate-700";
                };

                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => handleSelectOption(qIdx, oIdx)}
                    className={`w-full flex items-center justify-between px-4 py-3 text-xs font-semibold rounded-xl border text-left transition-all ${getOptionStyle()}`}
                  >
                    <span>{option}</span>
                    {showCorrect && <CheckCircle2 size={16} className="text-emerald-500" />}
                    {showIncorrect && <X size={16} className="text-red-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {submitted && showFeedback && score < questions.length && (
          <p className="text-xs font-bold text-red-500 flex items-center gap-1">
            <X size={14} /> Some answers were incorrect. Please try again!
          </p>
        )}

        <button
          type="submit"
          className="w-full sm:w-auto rounded-xl bg-purple-600 hover:bg-purple-700 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-md shadow-purple-600/25 active:scale-95 transition-all"
        >
          Submit Answer
        </button>
      </form>
    </div>
  );
}

export function CourseViewerClient({ course }: { course: any }) {
  const modules = course.modules_content || [];
  const totalLessons = modules.reduce((acc: number, mod: any) => acc + (mod.lessons?.length || 0), 0);

  const { data: session, status: sessionStatus } = useSession();
  const [supabaseUser, setSupabaseUser] = useState<any>(null);
  const [supabaseClient, setSupabaseClient] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  // Determine if current user is admin (auth returns role as "ADMIN")
  const isAdmin = session?.user?.role === "ADMIN";

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeVibe, setActiveVibe] = useState<string>("fiesta");
  const [showVibeMenu, setShowVibeMenu] = useState(false);

  // State
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showNameForm, setShowNameForm] = useState(false);
  const [userNameInput, setUserNameInput] = useState("");
  const [nameError, setNameError] = useState("");
  
  const [unlockKeyInput, setUnlockKeyInput] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [isUnlocking, setIsUnlocking] = useState(false);
  
  const [activeModule, setActiveModule] = useState(0);
  const [activeLesson, setActiveLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [enrollmentData, setEnrollmentData] = useState<{ enrolledAt: number; completedAt?: number; userName?: string; certificateId?: string } | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);

  // Initialize Supabase client and fetch user session
  useEffect(() => {
    if (sessionStatus === "loading") return;

    const initAuth = async () => {
      const client = createClient();
      setSupabaseClient(client);
      if (client) {
        const { data: { user } } = await client.auth.getUser();
        setSupabaseUser(user);
      }
      // If admin, automatically mark as enrolled and skip further checks
      if (isAdmin) {
        setIsEnrolled(true);
        setEnrollmentData({ admin: true, unlocked: true } as any);
      }
      setAuthChecking(false);
    };
    initAuth();
  }, [isAdmin, sessionStatus]);

  const userId = supabaseUser?.id || session?.user?.id || null;
  const isCourseUnlocked = course.isFree || isAdmin || !!(enrollmentData as any)?.unlocked;

  const isModuleLocked = useCallback((mIdx: number) => {
    if (isAdmin) return false;
    if (mIdx === 0) return false;
    
    // Check if course is paid and locked (not purchased / not free)
    if (!isCourseUnlocked && mIdx > 0) return true;
    
    // Chapter progression lock: locked if any previous module is not complete
    for (let prevIdx = 0; prevIdx < mIdx; prevIdx++) {
      const prevLessons = modules[prevIdx]?.lessons || [];
      const isPrevComplete = prevLessons.every((_: any, lIdx: number) => 
        completedLessons.has(`${course.slug}_${prevIdx}_${lIdx}`)
      );
      if (!isPrevComplete) return true;
    }
    
    return false;
  }, [isCourseUnlocked, modules, completedLessons, course.slug, isAdmin]);

  // Load theme and vibe preference from global theme mode on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = readThemeModeFromStorage();
      if (stored) {
        setIsDarkMode(stored === "dark");
      } else {
        const domMode = document.documentElement.dataset.mode;
        setIsDarkMode(domMode === "dark");
      }

      const storedVibe = localStorage.getItem("sky_course_vibe");
      if (storedVibe) {
        setActiveVibe(storedVibe);
      }
    }
  }, []);

  const toggleDarkMode = () => {
    const nextMode: ThemeMode = isDarkMode ? "light" : "dark";
    setIsDarkMode(nextMode === "dark");
    persistThemeMode(nextMode);
  };

  // Load enrollment and progress
  useEffect(() => {
    // Wait until auth state is fully checked (including NextAuth session loading)
    if (authChecking) return;

    // Admins automatically have full enrollment; skip DB look‑up
    if (isAdmin) {
      setIsEnrolled(true);
      setEnrollmentData({ admin: true, unlocked: true } as any);
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        let enrollment = null;
        let progress = [];

        if (!course.isFree) {
          if (supabaseClient && userId) {
            const { data: enrollData, error: enrollError } = await supabaseClient
              .from("user_workspace_data")
              .select("data")
              .eq("user_id", userId)
              .eq("store_name", "course_enrollments")
              .eq("item_id", course.slug)
              .maybeSingle();

            if (!enrollError && enrollData?.data) {
              enrollment = enrollData.data;
            }

            const { data: progData, error: progError } = await supabaseClient
              .from("user_workspace_data")
              .select("data")
              .eq("user_id", userId)
              .eq("store_name", "lesson_progress")
              .like("item_id", `${course.slug}_%`);

            if (!progError && progData) {
              progress = progData.map((d: any) => d.data);
            }
          }
        } else {
          enrollment = await skyDB.getEnrollment(course.slug);
          progress = await skyDB.getLessonProgress(course.slug);
        }

        if (enrollment) {
          setIsEnrolled(true);
          setEnrollmentData(enrollment);
        } else {
          setIsEnrolled(false);
          setEnrollmentData(null);
        }

        const set = new Set<string>();
        progress.forEach((p: any) => set.add(p.id));
        setCompletedLessons(set);
      } catch (e) {
        console.error("Failed to load course data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [course.slug, course.isFree, authChecking, supabaseClient, userId, isAdmin]);

  // Check if course is complete
  useEffect(() => {
    if (isEnrolled && completedLessons.size === totalLessons && totalLessons > 0) {
      const markComplete = async () => {
        try {
          if (!course.isFree) {
            if (supabaseClient && userId && enrollmentData) {
              const updatedEnrollment = {
                ...enrollmentData,
                completedAt: Date.now(),
              };
              await supabaseClient.from("user_workspace_data").upsert({
                user_id: userId,
                store_name: "course_enrollments",
                item_id: course.slug,
                data: updatedEnrollment,
                updated_at: new Date().toISOString()
              });
              setEnrollmentData(updatedEnrollment);
            }
          } else {
            await skyDB.markCourseCompleted(course.slug);
            const updated = await skyDB.getEnrollment(course.slug);
            if (updated) setEnrollmentData(updated);
          }
        } catch (e) {
          console.error("Failed to mark course complete:", e);
        }
      };
      markComplete();
    }
  }, [completedLessons.size, totalLessons, isEnrolled, course.slug, course.isFree, supabaseClient, userId, enrollmentData]);

  const handleEnrollClick = () => {
    // Admins never need to enroll manually
    if (isAdmin) return;
    setShowNameForm(true);
  };

  const handleEnrollSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const name = userNameInput.trim();
    if (!name) {
      setNameError("Please enter your name so we can print it on your certificate!");
      return;
    }
    if (name.length < 2) {
      setNameError("Please enter a valid full name.");
      return;
    }

    try {
      const certId = `SKY-CERT-${course.slug.substring(0, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const newEnrollment = {
        courseSlug: course.slug,
        enrolledAt: Date.now(),
        userName: name,
        certificateId: certId,
        unlocked: course.isFree,
      };

      if (!course.isFree) {
        if (!supabaseClient || !userId) {
          setNameError("Authentication required to enroll in paid courses.");
          return;
        }
        await supabaseClient.from("user_workspace_data").upsert({
          user_id: userId,
          store_name: "course_enrollments",
          item_id: course.slug,
          data: newEnrollment,
          updated_at: new Date().toISOString()
        });
        setIsEnrolled(true);
        setEnrollmentData(newEnrollment);
      } else {
        await skyDB.enrollInCourse(course.slug, name, certId);
        const enrollment = await skyDB.getEnrollment(course.slug);
        setIsEnrolled(true);
        setEnrollmentData(enrollment || null);
      }
    } catch (err) {
      console.error("Failed to enroll:", err);
      setNameError("An unexpected error occurred. Please try again.");
    }
  }, [course.slug, userNameInput, course.isFree, supabaseClient, userId]);

  const handleUnlockCourse = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const key = unlockKeyInput.trim();
    if (!key) {
      setUnlockError("Please enter a purchase key.");
      return;
    }

    setIsUnlocking(true);
    setUnlockError("");

    try {
      const response = await fetch("/api/courses/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseSlug: course.slug,
          courseTitle: course.title,
          purchaseKey: key,
        }),
      });

      const result = await response.json();
      if (!result.success) {
        setUnlockError(result.error || "Failed to verify key.");
      } else {
        setEnrollmentData(result.enrollment);
      }
    } catch (err) {
      console.error("Failed to unlock course:", err);
      setUnlockError("An unexpected error occurred. Please try again.");
    } finally {
      setIsUnlocking(false);
    }
  }, [course.slug, course.title, unlockKeyInput]);

  const handleSelectLesson = useCallback((moduleIndex: number, lessonIndex: number) => {
    setActiveModule(moduleIndex);
    setActiveLesson(lessonIndex);
    setShowCertificate(false);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleToggleComplete = useCallback(async () => {
    const key = `${course.slug}_${activeModule}_${activeLesson}`;
    const isComplete = completedLessons.has(key);

    try {
      if (!course.isFree) {
        if (!supabaseClient || !userId) return;

        if (isComplete) {
          await supabaseClient
            .from("user_workspace_data")
            .delete()
            .match({
              user_id: userId,
              store_name: "lesson_progress",
              item_id: key
            });

          setCompletedLessons((prev) => {
            const next = new Set(prev);
            next.delete(key);
            return next;
          });
        } else {
          const newProgress = {
            id: key,
            courseSlug: course.slug,
            moduleIndex: activeModule,
            lessonIndex: activeLesson,
            completedAt: Date.now(),
          };

          await supabaseClient.from("user_workspace_data").upsert({
            user_id: userId,
            store_name: "lesson_progress",
            item_id: key,
            data: newProgress,
            updated_at: new Date().toISOString()
          });

          setCompletedLessons((prev) => {
            const next = new Set(prev);
            next.add(key);
            return next;
          });
        }
      } else {
        if (isComplete) {
          await skyDB.unmarkLessonComplete(course.slug, activeModule, activeLesson);
          setCompletedLessons((prev) => {
            const next = new Set(prev);
            next.delete(key);
            return next;
          });
        } else {
          await skyDB.markLessonComplete(course.slug, activeModule, activeLesson);
          setCompletedLessons((prev) => {
            const next = new Set(prev);
            next.add(key);
            return next;
          });
        }
      }
    } catch (e) {
      console.error("Failed to toggle lesson:", e);
    }
  }, [course.slug, activeModule, activeLesson, completedLessons, course.isFree, supabaseClient, userId]);

  const navigateLesson = useCallback(
    (direction: "prev" | "next") => {
      if (direction === "next") {
        if (activeLesson < modules[activeModule].lessons.length - 1) {
          setActiveLesson((l) => l + 1);
        } else if (activeModule < modules.length - 1) {
          setActiveModule(activeModule + 1);
          setActiveLesson(0);
        }
      } else {
        if (activeLesson > 0) {
          setActiveLesson((l) => l - 1);
        } else if (activeModule > 0) {
          const prevMod = activeModule - 1;
          setActiveModule(prevMod);
          setActiveLesson(modules[prevMod].lessons.length - 1);
        }
      }
      setShowCertificate(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [activeModule, activeLesson, modules]
  );

  const isFirstLesson = activeModule === 0 && activeLesson === 0;
  const isLastLesson = !isCourseUnlocked
    ? (activeModule === 1 && activeLesson === 0)
    : (activeModule === modules.length - 1 && activeLesson === modules[modules.length - 1].lessons.length - 1);
  const isLastLessonOfChapter = !!modules[activeModule] && (activeLesson === modules[activeModule].lessons.length - 1);
  const currentLesson = modules[activeModule]?.lessons[activeLesson];
  const currentKey = `${course.slug}_${activeModule}_${activeLesson}`;
  const isCurrentComplete = completedLessons.has(currentKey);
  const percent = totalLessons > 0 ? Math.round((completedLessons.size / totalLessons) * 100) : 0;
  const isCourseComplete = completedLessons.size === totalLessons && totalLessons > 0;

  // Shared Vibe Dropdown Component
  const renderVibeDropdown = () => (
    <div className="relative shrink-0 z-35">
      <button
        onClick={() => setShowVibeMenu(!showVibeMenu)}
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all border ${
          isDarkMode 
            ? "bg-[color:var(--shell-accent-bg)] border-[color:var(--shell-accent-soft)] hover:bg-[color:var(--shell-accent-soft)]/50 text-[color:var(--shell-accent)]" 
            : "bg-white hover:bg-slate-100 text-slate-500 shadow-sm border-slate-200"
        }`}
        title="Change vibe theme"
      >
        <Palette size={16} />
      </button>
      
      <AnimatePresence>
        {showVibeMenu && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowVibeMenu(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className={`absolute right-0 mt-2 w-44 rounded-2xl p-2 z-40 border shadow-xl transition-colors ${
                isDarkMode 
                  ? "bg-[color:var(--shell-bg)] border-[color:var(--shell-accent-soft)]/40 text-slate-200" 
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 px-3 py-1.5 border-b border-slate-100 dark:border-white/5 mb-1">
                Choose Vibe Theme
              </p>
              <div className="space-y-0.5 max-h-56 overflow-y-auto scrollbar-none pr-1">
                {vibeThemes.map((vibe) => (
                  <button
                    key={vibe.id}
                    onClick={() => {
                      setActiveVibe(vibe.id);
                      localStorage.setItem("sky_course_vibe", vibe.id);
                      setShowVibeMenu(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-xl text-left transition-colors ${
                      activeVibe === vibe.id
                        ? (isDarkMode ? "bg-[color:var(--shell-accent-soft)] text-white" : "bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]")
                        : (isDarkMode ? "hover:bg-white/5 text-slate-300" : "hover:bg-slate-50 text-slate-700")
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${vibe.dotColor}`} />
                    <span className="capitalize">{vibe.id}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  if (isLoading) {
    return (
      <div className={`flex h-screen w-full items-center justify-center transition-colors duration-300 ${isDarkMode ? "bg-[color:var(--shell-bg)]" : "bg-gradient-to-br from-[#f5f3ff] to-[#eff6ff]"}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-10 w-10 rounded-full border-4 border-purple-600 border-t-transparent"
        />
      </div>
    );
  }

  // ── Enrollment Landing (not enrolled yet) ──
  if (!isEnrolled && !isAdmin) {
    const lvlColor = levelColors[course.level] || "#94a3b8";

    return (
      <div 
        className={`site-bg theme-${activeVibe} min-h-screen flex flex-col items-center justify-center px-6 py-12 transition-colors duration-500 ${
          isDarkMode 
            ? "bg-gradient-to-br from-[#070412] via-[#0f0b26] to-[#080517]" 
            : "bg-gradient-to-br from-[#f3f4f6] via-[#f5f3ff] to-[#ecfdf5]"
        }`}
        data-theme={activeVibe}
      >
        
        {/* Controls on Landing page */}
        <div className="absolute top-6 right-6 z-50 flex gap-2">
          {renderVibeDropdown()}
          
          <button
            onClick={toggleDarkMode}
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition-all duration-300 ${
              isDarkMode 
                ? "bg-[color:var(--shell-accent-bg)] border-[color:var(--shell-accent-soft)] text-[color:var(--shell-accent)] hover:bg-[color:var(--shell-accent-soft)]/50" 
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 shadow-sm"
            }`}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="w-full max-w-2xl"
        >
          {/* Back link */}
          <Link
            href="/labs"
            className={`inline-flex items-center gap-1.5 text-sm font-extrabold transition-colors mb-6 ${
              isDarkMode ? "text-slate-400 hover:text-purple-400" : "text-slate-500 hover:text-purple-750"
            }`}
          >
            <ArrowLeft size={16} /> Back to Labs
          </Link>

          {/* Course Card Container */}
          <div className={`rounded-3xl overflow-hidden border transition-all duration-500 backdrop-blur-md ${
            isDarkMode 
              ? "border-[color:var(--shell-accent-soft)]/40 bg-[color:var(--shell-bg)]/90 shadow-[0_20px_60px_rgba(0,0,0,0.4)]" 
              : "border-slate-200 bg-white/90 shadow-[0_12px_40px_rgba(0,0,0,0.04)]"
          }`}>
            {/* Playful Header bar */}
            <div
              className="h-3.5"
              style={{ background: `linear-gradient(90deg, ${lvlColor}, ${lvlColor}80)` }}
            />

            <div className="p-6 md:p-10">
              {/* Level Badge */}
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-black uppercase tracking-widest border shadow-sm"
                style={{ color: lvlColor, background: `${lvlColor}10`, borderColor: `${lvlColor}30` }}
              >
                {course.level}
              </span>

              <h1 className={`mt-5 text-3xl md:text-4xl font-black tracking-tight leading-tight transition-colors ${
                isDarkMode ? "text-white" : "text-slate-800"
              }`}>
                {course.title}
              </h1>

              <p className={`mt-4 text-sm md:text-base leading-relaxed font-medium transition-colors ${
                isDarkMode ? "text-slate-300" : "text-slate-600"
              }`}>
                {course.description}
              </p>

              {/* Meta grid */}
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className={`rounded-xl p-4 border shadow-inner flex flex-col items-center text-center transition-colors duration-300 ${
                  isDarkMode ? "bg-[color:var(--shell-accent-bg)]/20 border-[color:var(--shell-accent-soft)]/20" : "bg-slate-50 border-slate-100"
                }`}>
                  <Clock size={18} className="text-slate-400 mb-2" />
                  <p className={`text-sm font-black transition-colors ${isDarkMode ? "text-white" : "text-slate-800"}`}>{course.duration}</p>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Duration</p>
                </div>
                <div className={`rounded-xl p-4 border shadow-inner flex flex-col items-center text-center transition-colors duration-300 ${
                  isDarkMode ? "bg-[color:var(--shell-accent-bg)]/20 border-[color:var(--shell-accent-soft)]/20" : "bg-slate-50 border-slate-100"
                }`}>
                  <Layers size={18} className="text-slate-400 mb-2" />
                  <p className={`text-sm font-black transition-colors ${isDarkMode ? "text-white" : "text-slate-800"}`}>{modules.length} Modules</p>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{totalLessons} Lessons</p>
                </div>
{!course.isFree && (
  <div className={`rounded-xl p-4 border shadow-inner flex flex-col items-center text-center transition-colors duration-300 ${isDarkMode ? "bg-[color:var(--shell-accent-bg)]/20 border-[color:var(--shell-accent-soft)]/20" : "bg-slate-50 border-slate-100"}`}>
    <GraduationCap size={18} className="text-slate-400 mb-2" />
    <p className={`text-sm font-black transition-colors ${isDarkMode ? "text-white" : "text-slate-800"}`}>Verified ID</p>
    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Certification</p>
  </div>
)}
              </div>

              {/* Dynamic enrollment state view */}
              <AnimatePresence mode="wait">
                {!showNameForm ? (
                  <motion.div
                    key="landing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-8"
                  >
                    {/* Module preview */}
                    <div className="mb-6">
                      <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-3">
                        What you will learn
                      </p>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                        {modules.map((mod: any, idx: number) => (
                          <div key={idx} className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                            isDarkMode ? "bg-[color:var(--shell-accent-bg)]/20 border-[color:var(--shell-accent-soft)]/20" : "bg-slate-50 border-slate-100"
                          }`}>
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg border text-[11px] font-extrabold shrink-0 transition-colors bg-[color:var(--shell-accent-bg)] border-[color:var(--shell-accent-soft)]/40 text-[color:var(--shell-accent)]">
                              {idx + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-extrabold truncate transition-colors ${isDarkMode ? "text-slate-200" : "text-slate-200"}`}>{mod.title}</p>
                              <p className="text-[10px] text-slate-400 font-bold">{mod.lessons.length} lessons</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Enroll/Login button */}
                    {!course.isFree && !userId ? (
                      <div className="w-full">
                        <p className="text-xs font-bold text-center text-amber-500 mb-4 animate-pulse">
                          Authentication required. Paid course progress is securely stored in your cloud account.
                        </p>
                        <Link href="/login" className="block w-full">
                          <motion.button
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 py-4 text-base font-black text-white shadow-lg shadow-orange-500/20 hover:brightness-110 transition-all"
                          >
                            <User size={18} className="inline mr-2" />
                            Sign In to Enroll
                          </motion.button>
                        </Link>
                      </div>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleEnrollClick}
                        className="w-full rounded-2xl bg-gradient-to-r from-[color:var(--shell-accent)] to-[color:var(--shell-accent)]/80 py-4 text-base font-black text-[color:var(--shell-accent-contrast)] shadow-lg shadow-[color:var(--shell-accent-soft)] hover:brightness-110 transition-all animate-pulse"
                      >
                        <Sparkles size={18} className="inline mr-2 animate-pulse" />
                        Enroll in Course
                      </motion.button>
                    )}
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    onSubmit={handleEnrollSubmit}
                    className={`mt-8 pt-6 border-t text-left transition-colors ${isDarkMode ? "border-[#2d225b]" : "border-slate-100"}`}
                  >
                    <h3 className={`text-md font-black mb-2 flex items-center gap-2 transition-colors ${isDarkMode ? "text-white" : "text-slate-800"}`}>
                      <User size={18} className="text-purple-650" />
                      Personalize your Certification
                    </h3>
                    <p className={`text-xs font-medium mb-4 leading-relaxed transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                      Enter your full name as you would like it to appear on your verified certificate of completion. You cannot change this later.
                    </p>

                    <div className="relative">
                      <input
                        type="text"
                        value={userNameInput}
                        onChange={(e) => {
                          setUserNameInput(e.target.value);
                          setNameError("");
                        }}
                        placeholder="Enter your Full Name"
                        className={`w-full px-4 py-3 rounded-2xl border focus:outline-none focus:ring-2 focus:ring-[color:var(--shell-accent)] transition-all font-bold ${
                          isDarkMode 
                            ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)]/30 focus:bg-[color:var(--shell-accent-bg)]/65 text-white placeholder-slate-500" 
                            : "border-slate-200 bg-slate-50 focus:bg-white text-slate-800 placeholder-slate-400"
                        }`}
                      />
                    </div>

                    {nameError && (
                      <p className="mt-2 text-xs font-bold text-red-500">
                        {nameError}
                      </p>
                    )}

                    <div className="mt-6 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setShowNameForm(false)}
                        className={`flex-1 rounded-2xl py-3.5 text-sm font-bold transition-colors ${
                          isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-350" : "bg-slate-100 hover:bg-slate-200 text-slate-650"
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 rounded-2xl bg-gradient-to-r from-[color:var(--shell-accent)] to-[color:var(--shell-accent)]/80 py-3.5 text-sm font-black text-[color:var(--shell-accent-contrast)] shadow-md shadow-[color:var(--shell-accent-soft)] hover:brightness-110 transition-all"
                      >
                        Confirm Enrollment
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              <p className="mt-4 text-center text-[11px] text-slate-400 font-bold">
                {course.isFree ? "100% Free Learning Path • Certificate Included" : "Free Preview • Full Enrollment Verified"}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Main Course Viewer (enrolled) ──
  return (
    <div 
      className={`site-bg theme-${activeVibe} flex h-screen overflow-hidden transition-colors duration-500 ${
        isDarkMode 
          ? "bg-gradient-to-br from-[#0c071d] via-[#120a2e] to-[#0a0514]" 
          : "bg-gradient-to-br from-[#f5f3ff] via-[#eff6ff] to-[#fdf2f8]"
      }`}
      data-theme={activeVibe}
    >
      {/* Desktop Sidebar */}
      <div className="hidden md:block h-full border-[color:var(--shell-border)]">
        <CourseSidebar
          modules={modules}
          courseSlug={course.slug}
          activeModule={activeModule}
          activeLesson={activeLesson}
          completedLessons={completedLessons}
          totalLessons={totalLessons}
          onSelectLesson={handleSelectLesson}
          isEnrolled={isEnrolled || isAdmin}
          isFree={isCourseUnlocked}
          isAdmin={isAdmin}
          isDarkMode={isDarkMode}
        />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className={`md:hidden fixed inset-0 z-40 backdrop-blur-sm ${
                isDarkMode ? "bg-black/50" : "bg-slate-900/40"
              }`}
            />
            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="md:hidden fixed left-0 top-0 bottom-0 z-50 w-80"
            >
              <CourseSidebar
                modules={modules}
                courseSlug={course.slug}
                activeModule={activeModule}
                activeLesson={activeLesson}
                completedLessons={completedLessons}
                totalLessons={totalLessons}
                onSelectLesson={handleSelectLesson}
                isEnrolled={isEnrolled || isAdmin}
                isFree={isCourseUnlocked}
                isAdmin={isAdmin}
                isDarkMode={isDarkMode}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className={`shrink-0 flex items-center gap-3 px-4 md:px-6 py-3.5 border-b transition-colors duration-500 z-10 ${
          isDarkMode 
            ? "border-[color:var(--shell-accent-soft)]/20 bg-[color:var(--shell-bg)]/95 backdrop-blur-md" 
            : "border-[color:var(--shell-accent-soft)]/20 bg-white/95 backdrop-blur-md shadow-sm"
        }`}>
          {/* Mobile menu button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`md:hidden flex h-9 w-9 items-center justify-center rounded-xl transition-colors border ${
              isDarkMode 
                ? "bg-[color:var(--shell-accent-bg)] border-[color:var(--shell-accent-soft)]/20 text-slate-400 hover:text-white" 
                : "bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800"
            }`}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <Link
            href="/labs"
            className={`flex items-center gap-1.5 text-[12px] font-extrabold transition-colors shrink-0 ${
              isDarkMode ? "text-slate-550 hover:text-purple-350" : "text-slate-400 hover:text-slate-700"
            }`}
          >
            <ArrowLeft size={14} /> Labs
          </Link>

          <span className={isDarkMode ? "text-slate-750" : "text-slate-300"}>|</span>

          <h1 className={`text-[13px] font-black truncate flex-1 transition-colors ${
            isDarkMode ? "text-slate-200" : "text-slate-800"
          }`}>
            {course.title}
          </h1>

          {/* Progress */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <div className={`w-24 h-2 rounded-full border overflow-hidden transition-colors ${
              isDarkMode ? "bg-[color:var(--shell-accent-bg)]/50 border-[color:var(--shell-accent-soft)]/20" : "bg-slate-100 border-slate-200/50"
            }`}>
              <motion.div
                className="h-full rounded-full bg-[color:var(--shell-accent)] shadow-[0_0_8px_var(--shell-accent-soft)]"
                animate={{ width: `${percent}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className={`text-[11px] font-black transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>{percent}%</span>
          </div>

          {/* Theme Controls Container */}
          <div className="flex items-center gap-2 shrink-0">
            {renderVibeDropdown()}
            
            <button
              onClick={toggleDarkMode}
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all border ${
                isDarkMode 
                  ? "bg-[color:var(--shell-accent-bg)] border-[color:var(--shell-accent-soft)] hover:bg-[color:var(--shell-accent-soft)]/50 text-[color:var(--shell-accent)]" 
                  : "bg-white hover:bg-slate-100 text-slate-500 shadow-sm border-slate-250"
              }`}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          {isCourseComplete && (
            <button
              onClick={() => setShowCertificate(true)}
              className="flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1.5 text-[10px] font-black text-amber-600 hover:bg-amber-100 hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0 shadow-sm"
            >
              <GraduationCap size={12} />
              Certificate
            </button>
          )}
        </header>

        {/* Content Section */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-8 md:py-10">
          <div className={`border rounded-3xl p-6 md:p-10 lg:p-12 max-w-4xl mx-auto transition-all duration-500 ${
            isDarkMode 
              ? "bg-[color:var(--shell-bg)]/90 border-[color:var(--shell-accent-soft)]/40 shadow-[0_10px_50px_rgba(0,0,0,0.2)]" 
              : "bg-white border-[color:var(--shell-accent-soft)]/35 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
          }`}>
            <AnimatePresence mode="wait">
              {showCertificate ? (
                <motion.div key="certificate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <CourseCertificate
                    courseName={course.title}
                    userName={enrollmentData?.userName || "Student"}
                    completedAt={enrollmentData?.completedAt || Date.now()}
                    instructor={course.instructor}
                    certificateId={enrollmentData?.certificateId}
                    courseId={course.slug}
                  />
                </motion.div>
              ) : currentLesson ? (
                <motion.div
                  key={`${activeModule}-${activeLesson}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Module/Lesson breadcrumb */}
                  <div className={`mb-6 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider transition-colors ${
                    isDarkMode ? "text-slate-500" : "text-slate-400"
                  }`}>
                    <span>Module {activeModule + 1}</span>
                    <span className={isDarkMode ? "text-slate-750" : "text-slate-300"}>/</span>
                    <span>Lesson {activeLesson + 1}</span>
                  </div>

                  {isModuleLocked(activeModule) ? (
                    <div className="text-center py-12 md:py-20 px-4 flex flex-col items-center">
                      <div className="relative mb-6">
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 blur-xl opacity-25 animate-pulse" />
                        <div className={`relative h-20 w-20 flex items-center justify-center rounded-3xl border shadow-xl ${
                          isDarkMode 
                            ? "bg-slate-950/80 border-purple-500/30 text-purple-400 shadow-purple-950/20" 
                            : "bg-white border-purple-100 text-purple-600 shadow-purple-100"
                        }`}>
                          <Lock size={36} className="animate-bounce" />
                        </div>
                      </div>

                      <h2 className={`text-2xl md:text-3xl font-black tracking-tight transition-colors ${
                        isDarkMode ? "text-white" : "text-slate-800"
                      }`}>
                        {!isCourseUnlocked && activeModule > 0 ? "Premium Unit Locked" : "Chapter Locked"}
                      </h2>
                      
                      <div className={`mt-2.5 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        isDarkMode 
                          ? "bg-purple-950/30 border-purple-500/20 text-purple-400" 
                          : "bg-purple-50 border-purple-100 text-purple-600"
                      }`}>
                        <Sparkles size={10} /> {!isCourseUnlocked && activeModule > 0 ? "Paid Enrollment Required" : "Prerequisite Required"}
                      </div>

                      <p className={`mt-5 max-w-lg text-xs md:text-sm leading-relaxed font-medium transition-colors ${
                        isDarkMode ? "text-slate-400" : "text-slate-650"
                      }`}>
                        {!isCourseUnlocked && activeModule > 0 
                          ? "To access this module and unlock the full learning path—including intermediate and advanced coding projects, assignments, paytable models, math verification tools, and to receive your verified digital certificate—please enter your purchase key."
                          : "You must successfully answer the question at the end of the previous chapter to unlock this unit. Go back to the last lesson of the previous chapter and submit the correct answer."}
                      </p>

                      {!isCourseUnlocked && activeModule > 0 && (
                        <form onSubmit={handleUnlockCourse} className="mt-8 w-full max-w-sm text-left">
                          <div className="space-y-4">
                            <div className="relative">
                              <input
                                type="text"
                                value={unlockKeyInput}
                                onChange={(e) => {
                                  setUnlockKeyInput(e.target.value);
                                  setUnlockError("");
                                }}
                                placeholder="Enter Course Purchase Key"
                                className={`w-full px-4 py-3 rounded-2xl border focus:outline-none focus:ring-2 focus:ring-[color:var(--shell-accent)] transition-all font-bold ${
                                  isDarkMode 
                                    ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)]/30 focus:bg-[color:var(--shell-accent-bg)]/65 text-white placeholder-slate-500" 
                                    : "border-slate-200 bg-slate-50 focus:bg-white text-slate-800 placeholder-slate-400"
                                }`}
                              />
                            </div>

                            {unlockError && (
                              <p className="text-xs font-bold text-red-500">
                                {unlockError}
                              </p>
                            )}

                            <button
                              type="submit"
                              disabled={isUnlocking}
                              className="w-full rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 hover:brightness-110 py-4 text-xs font-black text-white shadow-lg shadow-purple-500/25 active:scale-95 transition-all disabled:opacity-50"
                            >
                              {isUnlocking ? "Verifying Key..." : "Unlock Full Course Access"}
                            </button>
                          </div>
                          
                          <div className="flex justify-between items-center px-1 mt-3">
                            <span className="text-[10px] text-slate-500 font-bold">
                              Don't have a key?
                            </span>
                            <a
                              href="/store"
                              className="text-[10px] font-black text-[color:var(--shell-accent)] hover:underline flex items-center gap-1 transition-all"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Purchase a Key →
                            </a>
                          </div>
                        </form>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <LessonContent lesson={currentLesson} isDarkMode={isDarkMode} />
                      
                      {isLastLessonOfChapter && (
                        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-white/10">
                          <ChapterQuizBox
                            lesson={currentLesson}
                            activeModule={activeModule}
                            activeLesson={activeLesson}
                            isComplete={isCurrentComplete}
                            onSuccess={handleToggleComplete}
                            isDarkMode={isDarkMode}
                            chapterTitle={modules[activeModule]?.title || ""}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="text-center py-20">
                  <p className="text-slate-500 font-bold">No content available for this lesson.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* Bottom Nav */}
        {!showCertificate && (
          <footer className={`shrink-0 flex items-center justify-between px-4 md:px-6 py-4 border-t transition-colors duration-500 z-10 ${
            isDarkMode 
              ? "border-[color:var(--shell-accent-soft)]/20 bg-[color:var(--shell-bg)]/95 shadow-[0_-4px_20px_rgba(0,0,0,0.15)]" 
              : "border-[color:var(--shell-accent-soft)]/25 bg-white shadow-md"
          }`}>
            {/* Previous */}
            <button
              onClick={() => navigateLesson("prev")}
              disabled={isFirstLesson}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-black transition-all ${
                isDarkMode 
                  ? "text-slate-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-20" 
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30"
              }`}
            >
              <ChevronLeft size={16} /> Previous
            </button>

            {/* Mark Complete */}
            {isLastLessonOfChapter && !isCurrentComplete ? (
              <button
                disabled
                className="opacity-55 cursor-not-allowed flex items-center gap-2 rounded-xl px-5 py-2.5 text-[12px] font-black border border-slate-200 dark:border-white/5 text-slate-400 dark:text-slate-650 bg-slate-100 dark:bg-slate-900"
              >
                <Circle size={16} /> Complete Quiz to Mark Complete
              </button>
            ) : (
              <button
                onClick={handleToggleComplete}
                disabled={!isCourseUnlocked && activeModule > 0}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-[12px] font-black transition-all ${
                  !isCourseUnlocked && activeModule > 0
                    ? "opacity-30 cursor-not-allowed bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/5 text-slate-400 dark:text-slate-650"
                    : isCurrentComplete
                    ? (isDarkMode 
                        ? "bg-[#0c392b] border border-[#106c50] text-[#34d399] hover:bg-[#0c392b]/80"
                        : "bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100/80")
                    : "bg-[color:var(--shell-accent-bg)] border border-[color:var(--shell-accent-soft)] text-[color:var(--shell-accent)] hover:bg-[color:var(--shell-accent-soft)]/80"
                }`}
              >
                {isCurrentComplete ? (
                  <>
                    <CheckCircle2 size={16} /> Completed
                  </>
                ) : (
                  <>
                    <Circle size={16} /> Mark Complete
                  </>
                )}
              </button>
            )}

            {/* Next */}
            <button
              onClick={() => {
                if (isLastLesson && isCourseComplete) {
                  setShowCertificate(true);
                } else {
                  navigateLesson("next");
                }
              }}
              disabled={(isLastLesson && !isCourseComplete) || (isLastLessonOfChapter && !isCurrentComplete)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-black transition-all ${
                ((isLastLesson && !isCourseComplete) || (isLastLessonOfChapter && !isCurrentComplete))
                  ? "opacity-35 cursor-not-allowed text-slate-450 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/5"
                  : isDarkMode 
                  ? "text-slate-400 hover:text-white hover:bg-white/[0.05]" 
                  : "text-slate-550 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              {isLastLessonOfChapter && !isCurrentComplete ? (
                <>Next (Solve Quiz to Unlock) <Lock size={11} className="ml-1" /></>
              ) : !course.isFree && activeModule === 0 && activeLesson === modules[0].lessons.length - 1 ? (
                <>Next (Locked) <Lock size={11} className="ml-1" /></>
              ) : (isLastLesson && isCourseComplete ? "View Certificate" : "Next")} <ChevronRight size={16} />
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
