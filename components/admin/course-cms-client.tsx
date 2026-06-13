"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Save, 
  BookOpen, 
  FileText, 
  Brain, 
  Clock, 
  Sparkles,
  Lock,
  Globe,
  Upload,
  Download
} from "lucide-react";
import Link from "next/link";

type Lesson = {
  title: string;
  type: "theory" | "practice" | "quiz";
  estimatedMinutes: number;
  content: string;
};

type Module = {
  title: string;
  description: string;
  lessons: Lesson[];
};

export function CourseCmsClient({ initialCourse }: { initialCourse: any }) {
  const router = useRouter();
  const supabase = createClient();

  // Course Metadata State
  const [course, setCourse] = useState(initialCourse);
  const [modules, setModules] = useState<Module[]>(initialCourse.modules_content || []);

  // Selection states for curriculum editor
  const [activeModuleIdx, setActiveModuleIdx] = useState<number>(0);
  const [activeLessonIdx, setActiveLessonIdx] = useState<number | null>(null);

  // UI status states
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  // Metadata handlers
  const handleMetaChange = (field: string, value: any) => {
    setCourse((prev: any) => ({ ...prev, [field]: value }));
  };

  // Export modules_content to JSON
  const exportJson = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(modules, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `${course.slug}-curriculum.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      
      setMessage("Curriculum exported successfully.");
      setMessageType("success");
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      console.error(err);
      setMessage(`Export failed: ${err.message}`);
      setMessageType("error");
    }
  };

  // Import modules_content from JSON
  const importJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== "string") {
          throw new Error("Failed to read file as text.");
        }
        
        const importedData = JSON.parse(text);
        
        // Validation logic
        if (!Array.isArray(importedData)) {
          throw new Error("Invalid format. The JSON file must contain a root-level array of modules.");
        }
        
        const validatedModules: Module[] = importedData.map((mod: any, modIdx: number) => {
          if (!mod || typeof mod !== "object") {
            throw new Error(`Module at index ${modIdx} must be a valid object.`);
          }
          if (typeof mod.title !== "string" || !mod.title.trim()) {
            throw new Error(`Module at index ${modIdx} is missing a valid 'title' (string).`);
          }
          
          const description = typeof mod.description === "string" ? mod.description : "";
          const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
          
          const validatedLessons: Lesson[] = lessons.map((les: any, lesIdx: number) => {
            if (!les || typeof les !== "object") {
              throw new Error(`Lesson at index ${lesIdx} in module "${mod.title}" must be an object.`);
            }
            if (typeof les.title !== "string" || !les.title.trim()) {
              throw new Error(`Lesson at index ${lesIdx} in module "${mod.title}" is missing a valid 'title' (string).`);
            }
            
            const type = (les.type === "theory" || les.type === "practice" || les.type === "quiz") ? les.type : "theory";
            const estimatedMinutes = typeof les.estimatedMinutes === "number" ? les.estimatedMinutes : 10;
            const content = typeof les.content === "string" ? les.content : "";
            
            return {
              title: les.title.trim(),
              type,
              estimatedMinutes,
              content
            };
          });
          
          return {
            title: mod.title.trim(),
            description,
            lessons: validatedLessons
          };
        });
        
        setModules(validatedModules);
        setActiveModuleIdx(0);
        setActiveLessonIdx(null);
        
        setMessage(`Successfully imported ${validatedModules.length} modules! Don't forget to click "Save Changes" to persist them.`);
        setMessageType("success");
      } catch (err: any) {
        console.error("JSON Import Validation Error:", err);
        setMessage(`Import failed: ${err.message}`);
        setMessageType("error");
      } finally {
        event.target.value = "";
      }
    };
    
    reader.readAsText(file);
  };

  // Import individual lesson Markdown/MDX content with frontmatter parsing
  const importMarkdownFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || activeLessonIdx === null) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== "string") {
          throw new Error("Failed to read file as text.");
        }

        // Parse optional YAML frontmatter
        const frontmatterMatch = text.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/);
        
        let finalBody = text;
        let fileTitle = "";
        let fileType: "theory" | "practice" | "quiz" | "" = "";
        let fileMinutes = 0;

        if (frontmatterMatch) {
          const yamlText = frontmatterMatch[1];
          finalBody = frontmatterMatch[2];

          // Parse YAML lines
          yamlText.split(/\r?\n/).forEach((line) => {
            const parts = line.split(":");
            if (parts.length >= 2) {
              const key = parts[0].trim().toLowerCase();
              const val = parts.slice(1).join(":").trim().replace(/^['"]|['"]$/g, "");

              if (key === "title") {
                fileTitle = val;
              } else if (key === "type") {
                if (val === "theory" || val === "practice" || val === "quiz") {
                  fileType = val;
                }
              } else if (key === "estimatedminutes" || key === "duration" || key === "minutes") {
                const parsedMin = parseInt(val, 10);
                if (!isNaN(parsedMin)) {
                  fileMinutes = parsedMin;
                }
              }
            }
          });
        }

        // Update active lesson state
        const nextModules = [...modules];
        const currentLesson = nextModules[activeModuleIdx].lessons[activeLessonIdx];

        nextModules[activeModuleIdx].lessons[activeLessonIdx] = {
          title: fileTitle || currentLesson.title,
          type: (fileType || currentLesson.type) as "theory" | "practice" | "quiz",
          estimatedMinutes: fileMinutes || currentLesson.estimatedMinutes,
          content: finalBody.trim()
        };

        setModules(nextModules);
        setMessage(`Successfully imported markdown file. ${frontmatterMatch ? "Parsed frontmatter metadata!" : ""}`);
        setMessageType("success");
      } catch (err: any) {
        console.error("Markdown Import Error:", err);
        setMessage(`Markdown import failed: ${err.message}`);
        setMessageType("error");
      } finally {
        event.target.value = "";
      }
    };

    reader.readAsText(file);
  };

  // Module actions
  const addModule = () => {
    const newMod: Module = {
      title: `New Module ${modules.length + 1}`,
      description: "Enter module description here...",
      lessons: []
    };
    setModules(prev => [...prev, newMod]);
    setActiveModuleIdx(modules.length);
    setActiveLessonIdx(null);
  };

  const deleteModule = (idx: number) => {
    if (!window.confirm("Are you sure you want to delete this module and all its lessons?")) return;
    const nextModules = modules.filter((_, i) => i !== idx);
    setModules(nextModules);
    setActiveModuleIdx(Math.max(0, idx - 1));
    setActiveLessonIdx(null);
  };

  const moveModule = (idx: number, direction: "up" | "down") => {
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === modules.length - 1) return;

    const nextModules = [...modules];
    const swapWith = direction === "up" ? idx - 1 : idx + 1;
    const temp = nextModules[idx];
    nextModules[idx] = nextModules[swapWith];
    nextModules[swapWith] = temp;

    setModules(nextModules);
    setActiveModuleIdx(swapWith);
    setActiveLessonIdx(null);
  };

  // Lesson actions
  const addLesson = (moduleIdx: number) => {
    const newLesson: Lesson = {
      title: `New Lesson ${modules[moduleIdx].lessons.length + 1}`,
      type: "theory",
      estimatedMinutes: 10,
      content: `# New Lesson\n\nWrite your lesson markdown content here.`
    };

    const nextModules = [...modules];
    nextModules[moduleIdx].lessons.push(newLesson);
    setModules(nextModules);
    setActiveLessonIdx(nextModules[moduleIdx].lessons.length - 1);
  };

  const deleteLesson = (moduleIdx: number, lessonIdx: number) => {
    if (!window.confirm("Are you sure you want to delete this lesson?")) return;
    const nextModules = [...modules];
    nextModules[moduleIdx].lessons = nextModules[moduleIdx].lessons.filter((_, i) => i !== lessonIdx);
    setModules(nextModules);
    setActiveLessonIdx(null);
  };

  const moveLesson = (moduleIdx: number, lessonIdx: number, direction: "up" | "down") => {
    const lessons = modules[moduleIdx].lessons;
    if (direction === "up" && lessonIdx === 0) return;
    if (direction === "down" && lessonIdx === lessons.length - 1) return;

    const nextLessons = [...lessons];
    const swapWith = direction === "up" ? lessonIdx - 1 : lessonIdx + 1;
    const temp = nextLessons[lessonIdx];
    nextLessons[lessonIdx] = nextLessons[swapWith];
    nextLessons[swapWith] = temp;

    const nextModules = [...modules];
    nextModules[moduleIdx].lessons = nextLessons;
    setModules(nextModules);
    setActiveLessonIdx(swapWith);
  };

  const handleLessonFieldChange = (field: keyof Lesson, value: any) => {
    if (activeLessonIdx === null) return;
    const nextModules = [...modules];
    nextModules[activeModuleIdx].lessons[activeLessonIdx] = {
      ...nextModules[activeModuleIdx].lessons[activeLessonIdx],
      [field]: value
    };
    setModules(nextModules);
  };

  // Save full state to Supabase
  const saveCourseData = async () => {
    setIsSaving(true);
    setMessage("Saving course to Supabase...");
    setMessageType("success");

    try {
      const response = await fetch("/api/admin/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ course, modules }),
      });
      const resData = await response.json();
      if (!response.ok || !resData.success) {
        throw new Error(resData.error || "Failed to save course data.");
      }

      setMessage("All changes saved successfully.");
      setMessageType("success");
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      console.error(err);
      setMessage(`Save failed: ${err.message}`);
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete course from database
  const deleteCourseData = async () => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete "${course.title}"? This cannot be undone.`)) return;

    setIsDeleting(true);
    setMessage("Deleting course from database...");
    setMessageType("error");

    try {
      const response = await fetch("/api/admin/courses", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ slug: course.slug }),
      });
      const resData = await response.json();
      if (!response.ok || !resData.success) {
        throw new Error(resData.error || "Failed to delete course.");
      }

      setMessage("Course deleted successfully. Redirecting...");
      router.push("/admin/courses");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setMessage(`Delete failed: ${err.message}`);
      setMessageType("error");
      setIsDeleting(false);
    }
  };

  const activeModule = modules[activeModuleIdx];
  const activeLesson = activeLessonIdx !== null && activeModule ? activeModule.lessons[activeLessonIdx] : null;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <Link href="/admin/courses" className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-electric transition mb-1.5">
            <ArrowLeft size={13} /> Back to Courses
          </Link>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <span>Course Editor</span>
            <span className="text-sm font-semibold text-slate-500 font-mono">({course.slug})</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={deleteCourseData}
            disabled={isSaving || isDeleting}
            className="rounded-xl border border-red-500/20 bg-red-500/10 px-4.5 py-2.5 text-xs font-black uppercase text-red-500 hover:bg-red-500 hover:text-white transition disabled:opacity-50"
          >
            Delete Course
          </button>
          
          <button
            onClick={saveCourseData}
            disabled={isSaving || isDeleting}
            className="flex items-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-xs font-black text-black hover:brightness-95 active:scale-98 transition disabled:opacity-50 shadow-[0_0_20px_rgba(53,215,255,0.25)]"
          >
            <Save size={14} /> {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Message Toast */}
      {message && (
        <div className={`p-4 rounded-xl border text-sm font-bold animate-pulse ${
          messageType === "error" 
            ? "border-red-500/30 bg-red-500/10 text-red-400" 
            : "border-electric/30 bg-electric/10 text-slate-200"
        }`}>
          {message}
        </div>
      )}

      {/* Main Grid Editor */}
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr_1.5fr] xl:grid-cols-[0.8fr_1fr_1.6fr]">
        
        {/* Panel 1: Course Metadata */}
        <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-5 space-y-4 h-fit">
          <h2 className="text-lg font-black text-white border-b border-white/5 pb-2">1. Metadata</h2>
          
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Title</label>
            <input 
              type="text" 
              value={course.title} 
              onChange={(e) => handleMetaChange("title", e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none font-bold" 
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Instructor</label>
            <input 
              type="text" 
              value={course.instructor} 
              onChange={(e) => handleMetaChange("instructor", e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none" 
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Level</label>
              <select 
                value={course.level} 
                onChange={(e) => handleMetaChange("level", e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Duration</label>
              <input 
                type="text" 
                value={course.duration} 
                onChange={(e) => handleMetaChange("duration", e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none" 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Category</label>
              <input 
                type="text" 
                value={course.category} 
                onChange={(e) => handleMetaChange("category", e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Access Mode</label>
              <select 
                value={course.is_free ? "true" : "false"} 
                onChange={(e) => handleMetaChange("is_free", e.target.value === "true")}
                className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none font-bold"
              >
                <option value="true">Free Access</option>
                <option value="false">Paid Access</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Image URL</label>
            <input 
              type="text" 
              value={course.image} 
              onChange={(e) => handleMetaChange("image", e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-zinc-400 focus:border-electric focus:outline-none truncate" 
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">URL Link</label>
            <input 
              type="text" 
              value={course.url} 
              onChange={(e) => handleMetaChange("url", e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-zinc-400 focus:border-electric focus:outline-none" 
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Tags (comma-separated)</label>
            <input 
              type="text" 
              value={Array.isArray(course.tags) ? course.tags.join(", ") : course.tags} 
              onChange={(e) => handleMetaChange("tags", e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none" 
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Description</label>
            <textarea 
              value={course.description} 
              onChange={(e) => handleMetaChange("description", e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-zinc-800 bg-black/60 px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none resize-none leading-relaxed" 
            />
          </div>
        </div>

        {/* Panel 2: Curriculum tree outline */}
        <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-5 flex flex-col h-[700px]">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h2 className="text-lg font-black text-white">2. Modules ({modules.length})</h2>
            <button 
              onClick={addModule}
              className="flex items-center gap-1 text-[10px] font-bold uppercase bg-electric/10 text-electric border border-electric/20 rounded-lg px-2.5 py-1.5 hover:bg-electric/25 transition"
            >
              <Plus size={10} /> Add Module
            </button>
          </div>

          {/* Bulk Import/Export Actions Bar */}
          <div className="flex items-center gap-2 mt-3 pb-3 border-b border-white/5">
            <button
              onClick={() => document.getElementById("curriculum-import-input")?.click()}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-black/40 hover:bg-black/60 py-2.5 text-[10px] font-extrabold uppercase text-slate-355 hover:text-white transition"
              title="Upload curriculum structure JSON"
            >
              <Upload size={11} className="text-electric" /> Import JSON
            </button>
            <button
              onClick={exportJson}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-black/40 hover:bg-black/60 py-2.5 text-[10px] font-extrabold uppercase text-slate-355 hover:text-white transition"
              title="Download curriculum structure JSON"
            >
              <Download size={11} className="text-electric" /> Export JSON
            </button>
            
            {/* Hidden Input file reader */}
            <input 
              type="file" 
              id="curriculum-import-input" 
              accept=".json" 
              onChange={importJson} 
              className="hidden" 
            />
          </div>

          {/* Modules selector list */}
          <div className="mt-3 flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
            {modules.length === 0 ? (
              <p className="text-xs text-zinc-650 text-center py-10 font-bold">No modules created yet.</p>
            ) : (
              modules.map((mod, modIdx) => (
                <div 
                  key={modIdx} 
                  className={`rounded-xl border p-3 transition-colors ${
                    activeModuleIdx === modIdx 
                      ? "border-electric bg-electric/[0.035] shadow-[0_0_12px_rgba(53,215,255,0.05)]" 
                      : "border-zinc-900 bg-black/20 hover:border-zinc-800"
                  }`}
                >
                  {/* Module header editor */}
                  <div className="flex items-start justify-between gap-2">
                    <input 
                      type="text"
                      value={mod.title}
                      onChange={(e) => {
                        const next = [...modules];
                        next[modIdx].title = e.target.value;
                        setModules(next);
                      }}
                      onClick={() => {
                        setActiveModuleIdx(modIdx);
                        setActiveLessonIdx(null);
                      }}
                      className="bg-transparent border-b border-transparent hover:border-zinc-800 focus:border-electric text-xs font-black text-white focus:outline-none flex-1 truncate py-0.5"
                    />

                    <div className="flex items-center gap-1">
                      <button onClick={() => moveModule(modIdx, "up")} disabled={modIdx === 0} className="p-1 rounded text-slate-500 hover:text-white disabled:opacity-30">
                        <ChevronUp size={12} />
                      </button>
                      <button onClick={() => moveModule(modIdx, "down")} disabled={modIdx === modules.length - 1} className="p-1 rounded text-slate-500 hover:text-white disabled:opacity-30">
                        <ChevronDown size={12} />
                      </button>
                      <button onClick={() => deleteModule(modIdx)} className="p-1 rounded text-slate-500 hover:text-red-500">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Module description */}
                  <input 
                    type="text"
                    value={mod.description}
                    placeholder="Enter module description..."
                    onChange={(e) => {
                      const next = [...modules];
                      next[modIdx].description = e.target.value;
                      setModules(next);
                    }}
                    onClick={() => {
                      setActiveModuleIdx(modIdx);
                      setActiveLessonIdx(null);
                    }}
                    className="w-full bg-transparent text-[10px] text-zinc-500 border-none focus:outline-none focus:text-zinc-300 mt-1 truncate"
                  />

                  {/* Lessons list under this module */}
                  <div className="mt-3.5 pl-3 border-l border-zinc-800 space-y-2">
                    {mod.lessons.map((les, lesIdx) => {
                      const isActive = activeModuleIdx === modIdx && activeLessonIdx === lesIdx;
                      return (
                        <div 
                          key={lesIdx}
                          onClick={() => {
                            setActiveModuleIdx(modIdx);
                            setActiveLessonIdx(lesIdx);
                          }}
                          className={`group rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-3 cursor-pointer select-none transition ${
                            isActive 
                              ? "border-cyan-500/40 bg-cyan-950/15 text-cyan-300" 
                              : "border-zinc-900 bg-zinc-950/40 text-slate-400 hover:text-slate-200 hover:border-zinc-800"
                          }`}
                        >
                          <span className="font-extrabold truncate flex-1 flex items-center gap-2">
                            <span className="text-[10px] opacity-50 font-mono">L{lesIdx + 1}</span>
                            {les.title}
                          </span>

                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                moveLesson(modIdx, lesIdx, "up");
                              }} 
                              disabled={lesIdx === 0} 
                              className="p-0.5 rounded text-slate-500 hover:text-white disabled:opacity-30"
                            >
                              <ChevronUp size={11} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                moveLesson(modIdx, lesIdx, "down");
                              }} 
                              disabled={lesIdx === mod.lessons.length - 1} 
                              className="p-0.5 rounded text-slate-500 hover:text-white disabled:opacity-30"
                            >
                              <ChevronDown size={11} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteLesson(modIdx, lesIdx);
                              }} 
                              className="p-0.5 rounded text-slate-500 hover:text-red-500"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    <button
                      onClick={() => addLesson(modIdx)}
                      className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-800 bg-black/10 py-2 text-[10px] font-bold text-zinc-500 hover:text-slate-300 hover:border-zinc-700 transition"
                    >
                      <Plus size={10} /> Add Lesson
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Panel 3: Lesson editor panel */}
        <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-5 flex flex-col h-[700px]">
          <h2 className="text-lg font-black text-white border-b border-white/5 pb-2">3. Lesson Editor</h2>

          {activeLesson ? (
            <div className="mt-4 flex-1 flex flex-col space-y-4 overflow-hidden">
              {/* Lesson meta settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Lesson Title</label>
                  <input 
                    type="text" 
                    value={activeLesson.title} 
                    onChange={(e) => handleLessonFieldChange("title", e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2.5 text-xs text-white focus:border-electric focus:outline-none font-bold" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Duration (mins)</label>
                    <input 
                      type="number" 
                      value={activeLesson.estimatedMinutes} 
                      onChange={(e) => handleLessonFieldChange("estimatedMinutes", Number(e.target.value))}
                      className="w-full rounded-xl border border-zinc-800 bg-black px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Type</label>
                    <select
                      value={activeLesson.type}
                      onChange={(e) => handleLessonFieldChange("type", e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-black px-3 py-2.5 text-xs text-white focus:border-electric focus:outline-none"
                    >
                      <option value="theory">Theory</option>
                      <option value="practice">Practice</option>
                      <option value="quiz">Quiz</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Lesson body markdown editor */}
              <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Lesson Content (Markdown Supported)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => document.getElementById("lesson-markdown-import")?.click()}
                      className="flex items-center gap-1 text-[9px] font-extrabold uppercase bg-electric/10 text-electric border border-electric/20 rounded px-2 py-0.5 hover:bg-electric/25 transition"
                      title="Import local .md or .mdx file"
                    >
                      <Upload size={9} /> Import MD File
                    </button>
                    <span className="text-zinc-600 font-mono text-[9px]">L{activeLessonIdx! + 1} content</span>
                  </div>
                  
                  {/* Hidden Markdown Uploader */}
                  <input
                    type="file"
                    id="lesson-markdown-import"
                    accept=".md,.mdx,.txt"
                    onChange={importMarkdownFile}
                    className="hidden"
                  />
                </div>
                <textarea 
                  value={activeLesson.content} 
                  onChange={(e) => handleLessonFieldChange("content", e.target.value)}
                  className="w-full flex-1 rounded-2xl border border-zinc-800 bg-black px-4 py-4 text-xs font-mono text-zinc-350 focus:border-electric focus:outline-none resize-none leading-relaxed overflow-y-auto scrollbar-thin" 
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 grid place-items-center text-center p-6">
              <div className="max-w-xs space-y-2.5">
                <div className="h-12 w-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500 shadow-inner">
                  <FileText size={20} />
                </div>
                <h3 className="font-extrabold text-white text-sm">No Lesson Selected</h3>
                <p className="text-xs text-zinc-550 leading-relaxed">Select a lesson from the curriculum manager in Section 2, or add a new lesson to start editing its study materials and scripts.</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
