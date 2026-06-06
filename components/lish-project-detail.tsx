"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Terminal, 
  BookOpen, 
  ChevronRight, 
  Cpu, 
  ArrowLeft, 
  Copy, 
  Check, 
  Sparkles, 
  Layers,
  Heart,
  Globe,
  ExternalLink,
  ChevronDown
} from "lucide-react";
import Link from "next/link";
import { Badge, Card, Eyebrow } from "./ui";
import { cn } from "@/lib/utils";

interface LishProjectDetailProps {
  project: {
    id: string;
    title: string;
    feature: string;
    description?: string;
    role?: string;
    techStack?: string[];
    featuresList?: string[];
    liveDemoUrl?: string;
    sourceCodeUrl?: string;
  };
}

/* ─────────────────────────── Split-Pane Doc Data ─────────────────────────── */
const docSections = [
  {
    id: "basics",
    title: "1. Basics",
    description: "Declaring variables, console printing, and basic arithmetic. Types are inferred automatically.",
    lish: `// Hello World
say "Hello World"

// Variables & Inference
let name be "Alex"
let age be 25

say name
say age

// Math & Operations
let a be 10
let b be 20
let result be a + b
say result`,
    metal: `Lish allocates string literals to the read-only data segment (.rodata).

Variables 'name' and 'age' are stored in registers or stack-frame offsets. Under optimization modes, Lish maps 'age' directly to R8D and 'name' to R9.

The expression 'a + b' compiles to a single, zero-overhead ADD machine instruction:
  mov eax, 10
  add eax, 20
  mov [result], eax

No garbage collector. No heap allocation. Just registers.`
  },
  {
    id: "control-flow",
    title: "2. Control Flow",
    description: "Readable natural English constructs mapping directly to zero-allocation hardware branch conditions.",
    lish: `let score be 60

if score is greater than or equal to 50
    say "Pass"
otherwise
    say "Fail"
end

// While Loops
let counter be 1
repeat while counter is less than or equal to 5
    say counter
    increase counter by 1
end

// Fast Repeat N Times
repeat 3 times
    say "Hello"
end`,
    metal: `The compiler evaluates English conditions and translates them to JNZ, JGE, or JL hardware jumps.

The 'repeat while' loop executes in-place using standard x64 CMP and dynamic jump instructions.

The 'repeat 3 times' compiles into an optimized down-counter using the CPU's RCX register, executing with the hardware-level LOOP instruction or subtraction checks in nanoseconds.`
  },
  {
    id: "functions",
    title: "3. Functions",
    description: "Definition and execution of functions with natural syntax and named parameter mappings.",
    lish: `function add takes a and b
    return a + b
end

let total be add(10, 20)
say total

// Descriptive parameters for layout
function area takes width and height
    return width * height
end

say area(width: 10, height: 5)`,
    metal: `Functions strictly follow the AMD64 system ABI calling convention.

Parameters 'a' and 'b' are loaded directly into RDI and RSI registers respectively. The output is popped out in the RAX register.

Named parameters ('width', 'height') are resolved compile-time into absolute register orderings, meaning zero runtime parsing overhead.`
  },
  {
    id: "data-structures",
    title: "4. Data Structures",
    description: "Dynamic array lists designed for maximum memory cache locality.",
    lish: `create fruits as list

add "Apple" to fruits
add "Banana" to fruits
add "Orange" to fruits

for each fruit in fruits
    say fruit
end

// Intuitively filter lists
for each fruit in fruits
    if fruit contains "App"
        say "Found apple match!"
    end
end`,
    metal: `Lish lists represent highly dense, contiguous memory structures (similar to Vectors).

Lish avoids pointer-chasing and aligns elements to 64-byte boundaries to maximize CPU L1/L2 cache line hits.

The 'contains' statement compiles directly to an optimized vectorized assembly string match using SIMD register operations.`
  },
  {
    id: "entities",
    title: "5. Entities & Actions",
    description: "Data structs and state actions. Replaces classic classes with clear data-oriented entities.",
    lish: `entity Player
    name as text
    health as integer
    score as integer
end

create player as Player
set player name to "Alex"
set player health to 100

// Actions modify struct states
entity Player
    health as integer

    action damage takes amount
        decrease health by amount
    end
end

player damage 25`,
    metal: `Entities compile to flat C-style structures with zero padding where possible.

Members map directly to memory offsets:
  [Player + 0] : Pointer to Name
  [Player + 8] : 64-bit Int Health
  [Player + 16]: 64-bit Int Score

The action 'damage' is transformed into a static function taking Player's memory address in RCX (the 'this' pointer) and 'amount' in RDX.`
  },
  {
    id: "file-io",
    title: "6. File I/O",
    description: "Reading and writing files via native operating system kernel system calls.",
    lish: `// Read file contents
let text be read file "notes.txt"
say text

// Write file contents
write "Fluency meets metal" to file "log.txt"`,
    metal: `File I/O operations resolve directly into OS-specific kernel syscall instructions.

Under Linux, 'read file' invokes syscall 0 (sys_read) after sys_open. On Windows, it invokes direct NtCreateFile and NtReadFile kernel entry points.

No virtual machine layers or heavy runtimes stand between your file calls and the filesystem.`
  },
  {
    id: "advanced",
    title: "7. Parallelism & ECS",
    description: "Data-oriented Entity Component System (ECS) compiler integrations for high-performance simulations.",
    lish: `component Position
    x as decimal
    y as decimal
end

component Velocity
    x as decimal
    y as decimal
end

system Movement
    for each entity with Position and Velocity
        increase Position.x by Velocity.x
        increase Position.y by Velocity.y
    end
end

// Multi-threaded loop execution
parallel for each entity in entities
    update entity
end`,
    metal: `The compiler recognizes ECS access patterns and arranges Components as a Structure of Arrays (SoA) in memory.

This allows the 'Movement' system to load positions and velocities in contiguous blocks, feeding them directly into CPU vector registers (YMM/ZMM) using AVX-512 vector instructions.

The 'parallel' loop maps to an ultra-lean, lock-free work-stealing thread scheduler, optimizing thread load without thread overhead.`
  }
];

export function LishProjectDetail({ project }: LishProjectDetailProps) {
  const [activeTab, setActiveTab] = useState("basics");
  const [copiedText, setCopiedText] = useState(false);
  const [cliStep, setCliStep] = useState(0);
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [activeTabNav, setActiveTabNav] = useState("manifesto");
  // Lish project always preserves its original parchment theme in both dark and light modes
  const isDarkMode = false;

  // Find active doc content
  const activeDoc = docSections.find((d) => d.id === activeTab) || docSections[0];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeDoc.lish);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  /* ─────────────────────────── CLI terminal simulator logic ─────────────────────────── */
  const terminalLines = [
    { text: "> lishc build src/game.lish", delay: 1000, type: "input" },
    { text: "[~] Lexing 14 files...", delay: 800, type: "info" },
    { text: "[~] Validating memory model...", delay: 1000, type: "info" },
    { text: "", delay: 200, type: "break" },
    { text: "[!] Logical Flaw in src/player.lish:", delay: 500, type: "warning" },
    { text: "    Line 12: 'decrease health by amount'", delay: 300, type: "warning" },
    { text: "    'amount' can be negative, which would increase health. ", delay: 300, type: "warning" },
    { text: "    Fix: constrain 'amount' to be a positive integer.", delay: 300, type: "warning" },
    { text: "", delay: 200, type: "break" },
    { text: "[✖] Build paused. Waiting for your revision.", delay: 800, type: "error" }
  ];

  useEffect(() => {
    if (cliStep < terminalLines.length) {
      const timer = setTimeout(() => {
        setTerminalHistory((prev) => [...prev, terminalLines[cliStep].text]);
        setCliStep((prev) => prev + 1);
      }, terminalLines[cliStep].delay);
      return () => clearTimeout(timer);
    }
  }, [cliStep]);

  const restartTerminal = () => {
    setTerminalHistory([]);
    setCliStep(0);
  };

  return (
    <div 
      className={cn(
        "min-h-screen font-sans selection:text-[#FAF9F6] relative overflow-hidden pb-0 transition-colors duration-300",
        isDarkMode 
          ? "bg-[#111622] text-[#FAF9F6] selection:bg-[#00E5FF] selection:text-[#0F1115]" 
          : "bg-[#FAF9F6] text-[#1B202E] selection:bg-[#5B4F10] selection:text-[#FAF9F6]"
      )}
    >
      
      {/* Decorative Warm/Cool Backdrops */}
      <div 
        className={cn(
          "absolute top-0 left-0 w-full h-[600px] pointer-events-none z-0 transition-opacity duration-300",
          isDarkMode 
            ? "bg-gradient-to-b from-[#00E5FF]/5 to-transparent" 
            : "bg-gradient-to-b from-[#5B4F10]/5 to-transparent"
        )} 
      />
      <div 
        className={cn(
          "absolute -top-[200px] left-[10%] w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none transition-colors duration-300",
          isDarkMode ? "bg-[#00E5FF]/3" : "bg-[#5B4F10]/3"
        )} 
      />

      {/* Grid Pattern Background - Subtly Paper-like */}
      <div 
        className={cn(
          "absolute inset-0 bg-[linear-gradient(rgba(91,79,16,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(91,79,16,0.015)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none opacity-60 z-0 mask-image:radial-gradient(ellipse_at_top,black_50%,transparent_100%)",
          isDarkMode && "bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)]"
        )} 
      />

      {/* Inner Site Shell Header (Lish Custom Menu as per snapshot) */}
      <header 
        className={cn(
          "relative z-20 border-b bg-opacity-85 backdrop-blur-md px-6 py-4 flex items-center justify-between max-w-7xl mx-auto rounded-t-2xl mt-4 transition-colors duration-300",
          isDarkMode 
            ? "border-[#272E3F] bg-[#111622]/85 text-slate-300" 
            : "border-[#EAE9E4] bg-[#FAF9F6]/85 text-slate-600"
        )}
      >
        <Link href="/projects" className={cn("flex items-center gap-2 transition", isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-[#1B202E]")}>
          <ArrowLeft size={16} />
          <span className="font-mono text-xs font-semibold tracking-wider">PORTFOLIO</span>
        </Link>
        
        <div className="flex items-center gap-2">
          <span className={cn("font-handwriting text-3xl font-bold tracking-tight transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>Lish</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <a 
            href="#manifesto" 
            className={cn(
              "transition duration-200", 
              isDarkMode ? "hover:text-white" : "hover:text-[#1B202E]",
              activeTabNav === "manifesto" && cn("text-current underline underline-offset-4 decoration-2", isDarkMode ? "decoration-[#00E5FF]" : "decoration-[#5B4F10]")
            )} 
            onClick={() => setActiveTabNav("manifesto")}
          >
            Manifesto
          </a>
          <a 
            href="#why-lish" 
            className={cn(
              "transition duration-200", 
              isDarkMode ? "hover:text-white" : "hover:text-[#1B202E]",
              activeTabNav === "why" && cn("text-current underline underline-offset-4 decoration-2", isDarkMode ? "decoration-[#00E5FF]" : "decoration-[#5B4F10]")
            )} 
            onClick={() => setActiveTabNav("why")}
          >
            Why Lish
          </a>
          <a 
            href="#design" 
            className={cn(
              "transition duration-200", 
              isDarkMode ? "hover:text-white" : "hover:text-[#1B202E]",
              activeTabNav === "design" && cn("text-current underline underline-offset-4 decoration-2", isDarkMode ? "decoration-[#00E5FF]" : "decoration-[#5B4F10]")
            )} 
            onClick={() => setActiveTabNav("design")}
          >
            Design
          </a>
          <a 
            href="#specification" 
            className={cn(
              "transition duration-200", 
              isDarkMode ? "hover:text-white" : "hover:text-[#1B202E]",
              activeTabNav === "spec" && cn("text-current underline underline-offset-4 decoration-2", isDarkMode ? "decoration-[#00E5FF]" : "decoration-[#5B4F10]")
            )} 
            onClick={() => setActiveTabNav("spec")}
          >
            Lexicon
          </a>
          <Link href="/casestudies/lish-systems-language" className={cn("transition duration-200", isDarkMode ? "hover:text-white" : "hover:text-[#1B202E]")}>
            Case Study
          </Link>
          {project.sourceCodeUrl && (
            <a href={project.sourceCodeUrl} target="_blank" rel="noopener noreferrer" className={cn("transition flex items-center gap-1", isDarkMode ? "hover:text-white" : "hover:text-[#1B202E]")}>
              GitHub <ExternalLink size={12} />
            </a>
          )}
        </div>

        <div>
          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "rounded-lg px-4 py-2 text-xs font-bold transition-all inline-block shadow-sm",
                isDarkMode ? "bg-white text-black hover:bg-slate-100" : "bg-[#0A1024] hover:bg-[#1e293b] text-white"
              )}
            >
              Read the Docs
            </a>
          )}
        </div>
      </header>

      {/* Main Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-16">

        {/* Hero Section (Recreates the elegance of the snapshot layout) */}
        <section id="manifesto" className="text-center py-10 md:py-16 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 
              className={cn(
                "font-handwriting text-6xl md:text-8xl font-light tracking-tight leading-tight transition-colors duration-300",
                isDarkMode ? "text-white" : "text-[#1B202E]"
              )}
            >
              Code as Literature.
            </h1>
            <p 
              className={cn(
                "mt-8 text-lg md:text-xl leading-relaxed max-w-3xl mx-auto font-sans font-light transition-colors duration-300",
                isDarkMode ? "text-slate-300" : "text-slate-600"
              )}
            >
              Lish is the first programming language designed to be read like a story and written like a letter. We believe that syntax should not be an obstruction to thought, but an elegant carriage for logic.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <a
                href="#specification"
                className={cn(
                  "rounded-md px-6 py-3 text-sm font-medium transition shadow-md",
                  isDarkMode 
                    ? "bg-[#00E5FF] hover:bg-white text-[#0F1115] font-semibold" 
                    : "bg-[#5B4F10] hover:bg-[#6f6014] text-[#FAF9F6]"
                )}
              >
                Begin the Narrative
              </a>
              <a
                href="#specification"
                className={cn(
                  "rounded-md border px-6 py-3 text-sm font-medium transition shadow-sm",
                  isDarkMode 
                    ? "border-white/10 bg-white/[0.04] text-white hover:border-[#00E5FF]/40 hover:bg-white/[0.08]" 
                    : "border-[#EAE9E4] bg-white text-[#1B202E] hover:bg-slate-50"
                )}
              >
                Read the Lexicon
              </a>
            </div>
          </motion.div>
        </section>

        {/* Pillars & Live Code Example Grid (Direct snapshot match) */}
        <section className={cn("py-16 border-t transition-colors", isDarkMode ? "border-[#272E3F]" : "border-[#EAE9E4]")}>
          <div className="grid gap-12 lg:grid-cols-[0.55fr_0.45fr] items-start">
            
            {/* Left Pillars */}
            <div className="space-y-12">
              <div className={cn("border-l-2 pl-6", isDarkMode ? "border-[#00E5FF]" : "border-[#5B4F10]")}>
                <h3 className={cn("font-handwriting text-3xl font-semibold transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>Natural Syntax</h3>
                <p className={cn("mt-3 leading-relaxed text-sm md:text-base font-light transition-colors", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                  Code that reads exactly as English. Eliminate the cognitive load of deciphering symbols; let the logic speak for itself.
                </p>
              </div>

              <div className={cn("border-l-2 pl-6", isDarkMode ? "border-[#00E5FF]" : "border-[#5B4F10]")}>
                <h3 className={cn("font-handwriting text-3xl font-semibold transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>Logical Flow</h3>
                <p className={cn("mt-3 leading-relaxed text-sm md:text-base font-light transition-colors", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                  Structured like a well-reasoned essay. Functions are chapters, variables are subjects, and execution is the narrative arc.
                </p>
              </div>

              <div className={cn("border-l-2 pl-6", isDarkMode ? "border-[#00E5FF]" : "border-[#5B4F10]")}>
                <h3 className={cn("font-handwriting text-3xl font-semibold transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>The Author's Compiler</h3>
                <p className={cn("mt-3 leading-relaxed text-sm md:text-base font-light transition-colors", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                  A compiler that acts as an editor, suggesting structural improvements and enforcing clarity rather than just catching syntax errors.
                </p>
              </div>
            </div>

            {/* Right Folio 1 Paper Card */}
            <div>
              <div 
                className={cn(
                  "rounded-2xl border p-6 shadow-md hover:shadow-lg transition relative overflow-hidden",
                  isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white"
                )}
              >
                {/* Paper texture overlay */}
                <div className="absolute inset-0 bg-[#FAF9F6]/5 pointer-events-none" />
                
                <div className={cn("flex items-center justify-between border-b pb-3 mb-4", isDarkMode ? "border-[#272E3F]" : "border-slate-100")}>
                  <span className="font-mono text-xs text-slate-400 tracking-wider">EXAMPLE</span>
                  <span className="font-mono text-xs text-slate-400">average.lish</span>
                </div>

                <pre 
                  className={cn(
                    "font-mono text-[13px] md:text-sm leading-relaxed whitespace-pre overflow-x-auto p-2 rounded-lg border",
                    isDarkMode ? "bg-black/30 text-slate-200 border-[#272E3F]" : "bg-[#FAF9F6]/80 text-[#1B202E] border-[#F0EFEA]"
                  )}
                >
{`to find the average of numbers,
    let the sum be zero,
    for each number in numbers
        add the number to the sum,
    then return the sum divided by the count of numbers.`}
                </pre>
                
                <div className="text-right mt-6">
                  <span className="font-serif text-xs italic text-slate-400">Folio 1</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* WHY LISH COMPARISON SECTION */}
        <section id="why-lish" className={cn("py-16 border-t transition-colors", isDarkMode ? "border-[#272E3F]" : "border-[#EAE9E4]")}>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Eyebrow className={cn("mb-2 font-mono", isDarkMode ? "text-[#00E5FF]" : "text-[#5B4F10]")}>// Why Lish?</Eyebrow>
            <h2 className={cn("font-handwriting text-4xl md:text-5xl font-semibold transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>
              A New Era of General-Purpose Design
            </h2>
            <p className={cn("text-base mt-4 font-light transition-colors leading-relaxed", isDarkMode ? "text-slate-300" : "text-slate-600")}>
              Lish was built because modern developers shouldn't have to choose between cognitive comfort and execution speed. Here is how Lish stacks up against standard general-purpose languages.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Syntax Card */}
            <div className={cn("rounded-2xl border p-6 shadow-sm hover:shadow-md transition relative overflow-hidden flex flex-col justify-between", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              <div>
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-4", isDarkMode ? "bg-[#00E5FF]/10 text-[#00E5FF]" : "bg-[#5B4F10]/10 text-[#5B4F10]")}>
                  <Sparkles size={20} />
                </div>
                <h4 className={cn("text-lg font-bold font-handwriting mb-2", isDarkMode ? "text-white" : "text-[#1B202E]")}>Intuitive Syntax</h4>
                <p className={cn("text-xs font-light leading-relaxed mb-4", isDarkMode ? "text-slate-400" : "text-slate-600")}>
                  No cryptic symbols, semicolons, or nested parentheses. Lish reads like plain English instructions, making the code self-documenting.
                </p>
              </div>
              <div className={cn("p-3 rounded-lg border text-[11px] font-mono", isDarkMode ? "bg-black/20 border-slate-800" : "bg-[#FAF9F6] border-[#F0EFEA]")}>
                <div className="text-slate-400 mb-1">// Lish:</div>
                <div className={cn("font-semibold", isDarkMode ? "text-white" : "text-[#5B4F10]")}>repeat 3 times</div>
                <div className="text-slate-400 mt-2 mb-1">// Python/JS:</div>
                <div className="text-slate-500">for (let i = 0; i &lt; 3; i++)</div>
              </div>
            </div>

            {/* Abstraction Card */}
            <div className={cn("rounded-2xl border p-6 shadow-sm hover:shadow-md transition relative overflow-hidden flex flex-col justify-between", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              <div>
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-4", isDarkMode ? "bg-[#00E5FF]/10 text-[#00E5FF]" : "bg-[#5B4F10]/10 text-[#5B4F10]")}>
                  <Layers size={20} />
                </div>
                <h4 className={cn("text-lg font-bold font-handwriting mb-2", isDarkMode ? "text-white" : "text-[#1B202E]")}>Zero-Cost Abstractions</h4>
                <p className={cn("text-xs font-light leading-relaxed mb-4", isDarkMode ? "text-slate-400" : "text-slate-600")}>
                  High-level structures like entities and component systems map directly to contiguous memory arrays and flat offsets at build time.
                </p>
              </div>
              <div className={cn("p-3 rounded-lg border text-[11px] font-mono", isDarkMode ? "bg-black/20 border-slate-800" : "bg-[#FAF9F6] border-[#F0EFEA]")}>
                <div className="text-slate-400 mb-1">// Lish:</div>
                <div className={cn("font-semibold", isDarkMode ? "text-white" : "text-[#5B4F10]")}>entity Player</div>
                <div className="text-slate-400 mt-2 mb-1">// OOP Languages:</div>
                <div className="text-slate-500">class Player &amp; heap pointers</div>
              </div>
            </div>

            {/* Simplicity Card */}
            <div className={cn("rounded-2xl border p-6 shadow-sm hover:shadow-md transition relative overflow-hidden flex flex-col justify-between", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              <div>
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-4", isDarkMode ? "bg-[#00E5FF]/10 text-[#00E5FF]" : "bg-[#5B4F10]/10 text-[#5B4F10]")}>
                  <Heart size={20} />
                </div>
                <h4 className={cn("text-lg font-bold font-handwriting mb-2", isDarkMode ? "text-white" : "text-[#1B202E]")}>Elegant Simplicity</h4>
                <p className={cn("text-xs font-light leading-relaxed mb-4", isDarkMode ? "text-slate-400" : "text-slate-600")}>
                  No heavy runtimes, no complex package config. A clean, single-binary compiler toolchain that gets out of your way and runs anywhere.
                </p>
              </div>
              <div className={cn("p-3 rounded-lg border text-[11px] font-mono", isDarkMode ? "bg-black/20 border-slate-800" : "bg-[#FAF9F6] border-[#F0EFEA]")}>
                <div className="text-slate-400 mb-1">// Dependencies:</div>
                <div className={cn("font-semibold", isDarkMode ? "text-white" : "text-[#5B4F10]")}>Zero Runtime / VM</div>
                <div className="text-slate-400 mt-2 mb-1">// Compiles to:</div>
                <div className="text-slate-500">Standalone direct machine binary</div>
              </div>
            </div>

            {/* Speed Card */}
            <div className={cn("rounded-2xl border p-6 shadow-sm hover:shadow-md transition relative overflow-hidden flex flex-col justify-between", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              <div>
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-4", isDarkMode ? "bg-[#00E5FF]/10 text-[#00E5FF]" : "bg-[#5B4F10]/10 text-[#5B4F10]")}>
                  <Cpu size={20} />
                </div>
                <h4 className={cn("text-lg font-bold font-handwriting mb-2", isDarkMode ? "text-white" : "text-[#1B202E]")}>Native Machine Speed</h4>
                <p className={cn("text-xs font-light leading-relaxed mb-4", isDarkMode ? "text-slate-400" : "text-slate-600")}>
                  Compiles directly to zero-overhead x64 machine code with advanced CPU register mapping and vector optimizations.
                </p>
              </div>
              <div className={cn("p-3 rounded-lg border text-[11px] font-mono", isDarkMode ? "bg-black/20 border-slate-800" : "bg-[#FAF9F6] border-[#F0EFEA]")}>
                <div className="text-slate-400 mb-1">// Engine:</div>
                <div className={cn("font-semibold", isDarkMode ? "text-white" : "text-[#5B4F10]")}>Raw x64 registers</div>
                <div className="text-slate-400 mt-2 mb-1">// Execution:</div>
                <div className="text-slate-500">Nanosecond scale operations</div>
              </div>
            </div>
          </div>
        </section>

        {/* SITE SNAPSHOT DISPLAY (Fulfills 'add this site img snapshot as well') */}
        <section id="design" className={cn("py-16 border-t transition-colors", isDarkMode ? "border-[#272E3F]" : "border-[#EAE9E4]")}>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Eyebrow className={cn("mb-2 font-mono", isDarkMode ? "text-[#00E5FF]" : "text-[#5B4F10]")}>// Interactive Site Snapshots</Eyebrow>
            <h2 className={cn("font-handwriting text-4xl md:text-5xl font-semibold transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>
              The Aesthetic Design Canvas
            </h2>
            <p className={cn("text-sm mt-3 font-light transition-colors", isDarkMode ? "text-slate-400" : "text-slate-500")}>
              Here are the original, visually stunning, high-fidelity design concepts for the Lish homepage and Lexicon reference.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Card 1: Homepage & Manifesto */}
            <div className={cn("rounded-[2.25rem] border p-4 shadow-xl overflow-hidden group transition-colors", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              {/* Mock browser header */}
              <div className={cn("flex items-center gap-2 border-b pb-3 px-2 mb-3", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <div className={cn("flex-1 max-w-xs mx-auto h-5 rounded-md text-[9px] flex items-center justify-center font-mono select-none border", isDarkMode ? "bg-slate-900 border-slate-800 text-slate-500" : "bg-slate-50 border-slate-100 text-slate-400")}>
                  lish-lang.org/home
                </div>
                <div className="w-6" />
              </div>

              <div className={cn("relative overflow-hidden rounded-[1.75rem] border shadow-inner", isDarkMode ? "border-slate-800 bg-black/20" : "border-[#F0EFEA] bg-[#FAF9F6]")}>
                {/* Actual Image Snapshot */}
                <img 
                  src="/lish_site_snapshot.png" 
                  alt="Lish Homepage Preview" 
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
              </div>
              <p className="text-xs font-mono text-center text-slate-400 mt-4">Design Concept: Home & Manifesto</p>
            </div>

            {/* Card 2: Lexicon & Syntax */}
            <div className={cn("rounded-[2.25rem] border p-4 shadow-xl overflow-hidden group transition-colors", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              {/* Mock browser header */}
              <div className={cn("flex items-center gap-2 border-b pb-3 px-2 mb-3", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <div className={cn("flex-1 max-w-xs mx-auto h-5 rounded-md text-[9px] flex items-center justify-center font-mono select-none border", isDarkMode ? "bg-slate-900 border-slate-800 text-slate-500" : "bg-slate-50 border-slate-100 text-slate-400")}>
                  lish-lang.org/lexicon
                </div>
                <div className="w-6" />
              </div>

              <div className={cn("relative overflow-hidden rounded-[1.75rem] border shadow-inner", isDarkMode ? "border-slate-800 bg-black/20" : "border-[#F0EFEA] bg-[#FAF9F6]")}>
                {/* Actual Image Snapshot */}
                <img 
                  src="/lish_lexicon_snapshot.png" 
                  alt="Lish Lexicon Specification Preview" 
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
              </div>
              <p className="text-xs font-mono text-center text-slate-400 mt-4">Design Concept: Syntax of Intent</p>
            </div>
          </div>
        </section>

        {/* Technical Split-Pane Explorer Redesigned for Parchment Theme */}
        <section id="specification" className={cn("py-16 border-t transition-colors", isDarkMode ? "border-[#272E3F]" : "border-[#EAE9E4]")}>
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className={cn("transition-colors", isDarkMode ? "text-[#00E5FF]" : "text-[#5B4F10]")} size={20} />
            <h3 className={cn("text-3xl font-bold font-handwriting tracking-tight transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>Technical Lexicon Specification</h3>
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.28fr_0.72fr] items-start">
            
            {/* Left specs selector list */}
            <div className={cn("flex flex-col gap-1.5 border rounded-2xl p-2.5 shadow-sm transition-colors", isDarkMode ? "bg-[#111622] border-[#272E3F]" : "bg-[#FAF9F6] border-[#EAE9E4]")}>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest px-3 py-1 select-none">
                Lish Specifications
              </span>
              {docSections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => {
                    setActiveTab(sec.id);
                    setCopiedText(false);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3 text-left transition",
                    activeTab === sec.id
                      ? isDarkMode 
                        ? "bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 font-semibold"
                        : "bg-[#5B4F10]/10 text-[#5B4F10] border border-[#5B4F10]/20 font-semibold"
                      : isDarkMode
                        ? "text-slate-400 hover:text-white hover:bg-white/[0.02] border border-transparent"
                        : "text-slate-500 hover:text-[#1B202E] hover:bg-slate-100 border border-transparent"
                  )}
                >
                  <span className="font-serif text-sm">{sec.title}</span>
                  <ChevronRight size={13} className={cn(activeTab === sec.id ? "opacity-100 text-current" : "opacity-30")} />
                </button>
              ))}
            </div>

            {/* Right split-panes */}
            <div className={cn("border rounded-[2rem] overflow-hidden shadow-md flex flex-col min-h-[500px] transition-colors", isDarkMode ? "border-[#272E3F] bg-[#161D2B]" : "border-[#EAE9E4] bg-white")}>
              
              {/* Split Header */}
              <div className={cn("border-b px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors", isDarkMode ? "bg-[#111622] border-b-[#272E3F]" : "bg-[#FAF9F6] border-b-[#EAE9E4]")}>
                <div>
                  <h4 className={cn("text-xl font-bold font-handwriting transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>{activeDoc.title}</h4>
                  <p className={cn("text-xs mt-1 max-w-xl font-light transition-colors", isDarkMode ? "text-slate-400" : "text-slate-500")}>{activeDoc.description}</p>
                </div>
                <button
                  onClick={handleCopyCode}
                  className={cn(
                    "flex items-center gap-1.5 text-xs font-mono border rounded-md px-3 py-1.5 transition select-none self-end md:self-auto bg-white shadow-sm",
                    isDarkMode 
                      ? "border-white/10 bg-white/[0.02] text-slate-300 hover:text-[#00E5FF] hover:border-[#00E5FF]/30" 
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#5B4F10] hover:border-[#5B4F10]/30"
                  )}
                >
                  {copiedText ? (
                    <>
                      <Check size={13} className={isDarkMode ? "text-[#00E5FF]" : "text-[#5B4F10]"} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      Copy Lish
                    </>
                  )}
                </button>
              </div>

              {/* Panes */}
              <div className={cn("grid md:grid-cols-2 flex-1 divide-y md:divide-y-0 md:divide-x transition-colors", isDarkMode ? "divide-[#272E3F]" : "divide-[#EAE9E4]")}>
                
                {/* Intent Left Pane (Typewriter Parchment style) */}
                <div className={cn("p-6 flex flex-col transition-colors", isDarkMode ? "bg-[#0E1116]" : "bg-white")}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={cn("w-2 h-2 rounded-full", isDarkMode ? "bg-[#00E5FF]" : "bg-[#5B4F10]")} />
                    <span className={cn("text-xs font-mono font-semibold uppercase tracking-wider", isDarkMode ? "text-[#00E5FF]" : "text-[#5B4F10]")}>
                      The Lish (Intent)
                    </span>
                  </div>
                  <pre 
                    className={cn(
                      "font-mono text-[13px] leading-relaxed overflow-auto flex-1 select-all p-4 rounded-xl border max-h-[360px] scrollbar-none whitespace-pre",
                      isDarkMode ? "bg-black/30 text-slate-200 border-[#272E3F]" : "bg-[#FAF9F6]/75 text-[#1B202E] border-[#F0EFEA]"
                    )}
                  >
                    <code>{activeDoc.lish}</code>
                  </pre>
                </div>

                {/* Machine Right Pane (Technical blueprint style) */}
                <div className={cn("p-6 flex flex-col transition-colors", isDarkMode ? "bg-[#0A0D10]/50" : "bg-[#FAF9F6]/40")}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={cn("w-2 h-2 rounded-full", isDarkMode ? "bg-[#00E5FF]" : "bg-[#0A1024]")} />
                    <span className={cn("text-xs font-mono font-semibold uppercase tracking-wider", isDarkMode ? "text-[#00E5FF]" : "text-[#0A1024]")}>
                      The Metal (Machine Assembly)
                    </span>
                  </div>
                  <div 
                    className={cn(
                      "font-mono text-sm leading-relaxed overflow-auto flex-1 p-4 rounded-xl border max-h-[360px] scrollbar-none",
                      isDarkMode ? "bg-black/30 text-slate-300 border-[#272E3F]" : "bg-white text-[#1B202E] border-[#EAE9E4]"
                    )}
                  >
                    <p className={cn("text-sm whitespace-pre-line leading-relaxed font-sans font-light", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                      {activeDoc.metal}
                    </p>
                  </div>
                </div>

              </div>

              {/* Status bar */}
              <div className={cn("border-t px-6 py-3 flex items-center justify-between text-[11px] font-mono transition-colors", isDarkMode ? "bg-[#111622] border-t-[#272E3F] text-slate-500" : "bg-[#FAF9F6] border-t-[#EAE9E4] text-slate-400")}>
                <span>Compiler action: direct zero-overhead x64 compiler map</span>
                <span>Syntactic Model: plain English logic</span>
              </div>
            </div>

          </div>
        </section>

        {/* CLI experience section (contrasts Raw Metal black with Plain English white) */}
        <section className={cn("py-16 border-t transition-colors", isDarkMode ? "border-[#272E3F]" : "border-[#EAE9E4]")}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Terminal className={cn("transition-colors", isDarkMode ? "text-[#00E5FF]" : "text-[#5B4F10]")} size={20} />
              <h3 className={cn("text-3xl font-bold font-handwriting tracking-tight transition-colors duration-300", isDarkMode ? "text-white" : "text-[#1B202E]")}>Raw Metal Compiler CLI</h3>
            </div>
            <button
              onClick={restartTerminal}
              className={cn(
                "text-xs font-mono border rounded-md px-2.5 py-1.5 transition shadow-sm",
                isDarkMode 
                  ? "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white" 
                  : "border-slate-200 bg-white text-slate-500 hover:text-[#1B202E]"
              )}
            >
              Re-run compiler diagnostics
            </button>
          </div>

          <div className="rounded-[1.75rem] border border-black bg-[#0F1115] shadow-2xl overflow-hidden font-mono text-sm relative">
            <div className="bg-black/50 px-5 py-3 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#FF5252]/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="text-[11px] text-slate-500 select-none">lishc compiler console</span>
              <span className="w-10" />
            </div>

            <div className="p-6 md:p-8 space-y-2 min-h-[300px] bg-[#0A0D10] text-[#FAF9F6] relative">
              <AnimatePresence>
                {terminalHistory.map((line, idx) => {
                  let colorClass = "text-slate-300";
                  if (line.startsWith(">")) {
                    colorClass = "text-[#00E5FF] font-semibold";
                  } else if (line.startsWith("[!]")) {
                    colorClass = "text-[#FF5252] font-semibold mt-4 block";
                  } else if (line.startsWith("[~]")) {
                    colorClass = "text-slate-400";
                  } else if (line.startsWith("[✖]")) {
                    colorClass = "text-[#FF5252] font-black border border-[#FF5252]/20 bg-[#FF5252]/5 px-3 py-1.5 rounded-lg mt-4 inline-block";
                  } else if (line.includes("Line 12:") || line.includes("can be negative") || line.includes("Fix:")) {
                    colorClass = "text-orange-300 pl-4 border-l border-[#FF5252]/30";
                  }

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={colorClass}
                    >
                      {line}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {cliStep < terminalLines.length && (
                <div className="flex items-center gap-2 text-[#00E5FF]">
                  <span>[compiling source...]</span>
                  <motion.span 
                    animate={{ opacity: [1, 0, 1] }} 
                    transition={{ repeat: Infinity, duration: 0.85 }}
                    className="w-1.5 h-3.5 bg-[#00E5FF]"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

      </div>

      {/* Official Footnotes / Footer (Snapshot direct match) */}
      <footer className={cn("text-slate-400 py-12 px-6 mt-20 border-t z-10 relative transition-colors duration-300", isDarkMode ? "bg-[#070D18] border-slate-900" : "bg-[#0A111F] border-slate-800")}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="font-handwriting text-3xl font-bold text-white tracking-tight">Lish</div>
          
          <div className="flex flex-wrap justify-center gap-6 text-xs font-mono uppercase tracking-widest text-slate-400">
            <a href="#manifesto" className="hover:text-white transition">Manifesto</a>
            <a href="#why-lish" className="hover:text-white transition">Why Lish</a>
            <a href="#specification" className="hover:text-white transition">The Lexicon</a>
            <Link href="/casestudies/lish-systems-language" className="hover:text-white transition">Case Study</Link>
            <a href="#design" className="hover:text-white transition">Security</a>
            <a href="#design" className="hover:text-white transition">Privacy</a>
          </div>

          <div className="text-xs font-mono text-slate-500 text-center md:text-right mt-2 md:mt-0">
            © 1892-2024 Lish Foundation. Crafted as a form of authorship.
          </div>
        </div>
      </footer>

    </div>
  );
}
