"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import { Input, Textarea } from "@/components/ui";
import { money } from "@/lib/utils";
import confetti from "canvas-confetti";

const PROJECT_AREAS = [
  "Web App", "Game App", "Slots", "Slot Framework", "Desktop App", "Android/iOS App"
];

const ENGAGEMENTS = [
  "Freelance", "Contract Basis", "Full Time"
];

export function ProjectForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Quick selections
  const [areas, setAreas] = useState<string[]>([]);
  const [engagement, setEngagement] = useState<string>("");
  const [budget, setBudget] = useState<string>("");
  
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customAreaInput, setCustomAreaInput] = useState("");

  const [localizedBudgets, setLocalizedBudgets] = useState<string[]>([
    "$5k - $25k", "$25k - $100k", "$100k - $500k", "$500k+"
  ]);

  useEffect(() => {
    // Generate localized budget strings to match store currency on client-side
    // Base amounts are in INR (e.g. 5,000 INR = 500000 paise)
    setLocalizedBudgets([
      `${money(500000, "inr")} - ${money(2500000, "inr")}`,
      `${money(2500000, "inr")} - ${money(10000000, "inr")}`,
      `${money(10000000, "inr")} - ${money(50000000, "inr")}`,
      `${money(50000000, "inr")}+`
    ]);
  }, []);

  const toggleArea = (area: string) => {
    setAreas(prev => prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    // Build enhanced message
    const userMessage = formData.get("message") as string;
    let finalMessage = `[Project Areas: ${areas.length ? areas.join(", ") : "None"}]\n`;
    finalMessage += `[Engagement: ${engagement || "None"}]\n\n`;
    finalMessage += userMessage;
    
    formData.set("message", finalMessage);
    
    // Set budget if selected
    if (budget) {
      formData.set("budget", budget);
    }

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          accept: "application/json",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to submit");
      }

      setStatus("success");
      
      // Scroll to the form so the user can clearly see the success state and confetti
      if (canvasRef.current) {
        canvasRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      
      // Fire short local confetti
      if (canvasRef.current) {
        const myConfetti = confetti.create(canvasRef.current, {
          resize: true,
          useWorker: true
        });
        
        myConfetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 },
          startVelocity: 60,
          gravity: 1.5,
          ticks: 150,
          colors: ['#10b981', '#34d399', '#facc15', '#60a5fa']
        });
      }

      // Reset form states
      setAreas([]);
      setEngagement("");
      setBudget("");
      form.reset();
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  return (
    <div className="relative overflow-hidden">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-50 h-full w-full" />
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
            className="flex flex-col items-center justify-center py-10 px-6 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}
              className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/30"
            >
              <CheckCircle size={40} className="drop-shadow-lg" />
            </motion.div>
            <h3 className="text-2xl font-black text-white">Inquiry Sent!</h3>
            <p className="mt-2 text-sm text-slate-300 max-w-sm">
              Thank you for reaching out. Our team will review your project details and get back to you shortly.
            </p>
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              onClick={() => setStatus("idle")}
              className="mt-6 text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 transition-colors"
            >
              Submit another inquiry
            </motion.button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.4 }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 p-5"
          >
            {/* Quick Selections */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Project Area</label>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {PROJECT_AREAS.map(area => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleArea(area)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${areas.includes(area) ? 'border-[color:var(--shell-accent)] bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)]' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20'}`}
                    >
                      {area}
                    </button>
                  ))}
                  {areas.filter(a => !PROJECT_AREAS.includes(a)).map(area => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleArea(area)}
                      className="rounded-full border border-[color:var(--shell-accent)] bg-[color:var(--shell-accent)] px-3 py-1 text-xs font-medium text-[color:var(--shell-accent-contrast)] transition-colors"
                    >
                      {area} <span className="ml-1 opacity-70">×</span>
                    </button>
                  ))}
                  {showCustomInput ? (
                    <input
                      type="text"
                      autoFocus
                      value={customAreaInput}
                      onChange={(e) => setCustomAreaInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = customAreaInput.trim();
                          if (val && !areas.includes(val)) {
                            setAreas([...areas, val]);
                          }
                          setCustomAreaInput("");
                          setShowCustomInput(false);
                        } else if (e.key === 'Escape') {
                          setShowCustomInput(false);
                        }
                      }}
                      onBlur={() => {
                        const val = customAreaInput.trim();
                        if (val && !areas.includes(val)) {
                          setAreas([...areas, val]);
                        }
                        setCustomAreaInput("");
                        setShowCustomInput(false);
                      }}
                      className="rounded-full border border-electric/60 bg-white/10 px-3 py-0.5 text-xs font-medium text-white outline-none w-28 h-6 focus:ring-1 focus:ring-electric/50"
                      placeholder="Type & Enter"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowCustomInput(true)}
                      className="rounded-full border border-white/10 border-dashed px-3 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-300"
                    >
                      + Custom
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Engagement</label>
                <div className="flex flex-wrap gap-1.5">
                  {ENGAGEMENTS.map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEngagement(type === engagement ? "" : type)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${type === engagement ? 'border-electric/50 bg-electric/20 text-electric' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Budget Range</label>
                <div className="flex flex-wrap gap-1.5">
                  {localizedBudgets.map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b === budget ? "" : b)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${b === budget ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-400' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20'}`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                {/* Hidden budget field to ensure it gets captured in FormData if needed as string fallback */}
                <input type="hidden" name="budget" value={budget} />
              </div>
            </div>

            {/* Standard Fields (Compact) */}
            <div className="grid gap-3 sm:grid-cols-2 mt-2">
              <Input name="name" required placeholder="Your Name" disabled={status === "submitting"} className="bg-white/5 focus:bg-white/10 py-2.5 px-3 text-sm rounded-xl h-auto" />
              <Input name="email" required type="email" placeholder="Email Address" disabled={status === "submitting"} className="bg-white/5 focus:bg-white/10 py-2.5 px-3 text-sm rounded-xl h-auto" />
              <Input name="company" placeholder="Company (Optional)" disabled={status === "submitting"} className="bg-white/5 focus:bg-white/10 py-2.5 px-3 text-sm rounded-xl h-auto sm:col-span-2" />
            </div>
            
            <div className="space-y-1">
              <Textarea 
                name="message" 
                required 
                placeholder="Additional details about your project..." 
                className="min-h-[100px] bg-white/5 focus:bg-white/10 py-3 px-3 text-sm rounded-xl resize-y" 
                disabled={status === "submitting"}
              />
            </div>
            
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}

            <div className="mt-2 flex items-center justify-between">
              <p className="text-[10px] text-slate-500 hidden sm:block">We usually respond within 24 hours.</p>
              <button 
                type="submit" 
                disabled={status === "submitting"}
                className="group relative inline-flex w-full sm:w-fit items-center justify-center gap-2 overflow-hidden rounded-full bg-[color:var(--shell-accent)] px-6 py-2.5 text-xs font-black text-[color:var(--shell-accent-contrast)] transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[color:var(--shell-accent-soft)] disabled:opacity-70 disabled:hover:translate-y-0"
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  {status === "submitting" ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Submit Inquiry 
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </span>
                <div className="absolute inset-0 z-0 bg-white/20 translate-y-full transition-transform group-hover:translate-y-0" />
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
