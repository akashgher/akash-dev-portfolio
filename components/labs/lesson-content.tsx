"use client";

import { motion } from "framer-motion";
import { BookOpen, Code2, HelpCircle, Copy, Check } from "lucide-react";
import React, { useState, useCallback } from "react";
import type { CourseLesson } from "@/lib/content";

const typeConfig: Record<string, { icon: typeof BookOpen; label: string; color: string; bg: string }> = {
  theory: { icon: BookOpen, label: "Theory", color: "#0284c7", bg: "rgba(56,189,248,0.15)" },
  practice: { icon: Code2, label: "Practice", color: "#059669", bg: "rgba(52,211,153,0.15)" },
  quiz: { icon: HelpCircle, label: "Quiz", color: "#7c3aed", bg: "rgba(192,132,252,0.15)" },
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className="absolute right-3 top-3 rounded-lg bg-white/10 p-1.5 text-slate-400 hover:bg-white/20 hover:text-white transition-all"
      title="Copy code"
    >
      {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
    </button>
  );
}

function renderMarkdownContent(content: string, isDarkMode: boolean) {
  const lines = content.split("\n");
  const elements: React.JSX.Element[] = [];
  let i = 0;
  let elementKey = 0;

  const renderInlineCode = (text: string) => {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className={`rounded border px-1.5 py-0.5 text-[12px] font-mono font-semibold transition-colors ${
            isDarkMode 
              ? "bg-[color:var(--shell-accent-bg)]/30 border-[color:var(--shell-accent-soft)]/20 text-[color:var(--shell-accent)]" 
              : "bg-[color:var(--shell-accent-bg)]/20 border-[color:var(--shell-accent-soft)]/10 text-[color:var(--shell-accent)]"
          }`}>
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={i}>{renderBoldItalic(part)}</span>;
    });
  };

  const renderInlineFormatting = (text: string) => {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className={`rounded border px-1.5 py-0.5 text-[12px] font-mono font-semibold transition-colors ${
            isDarkMode 
              ? "bg-[color:var(--shell-accent-bg)]/30 border-[color:var(--shell-accent-soft)]/20 text-[color:var(--shell-accent)]" 
              : "bg-[color:var(--shell-accent-bg)]/20 border-[color:var(--shell-accent-soft)]/10 text-[color:var(--shell-accent)]"
          }`}>
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={i}>{renderBoldItalic(part)}</span>;
    });
  };

  const renderBoldItalic = (text: string) => {
    const boldParts = text.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className={`font-extrabold transition-colors ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  while (i < lines.length) {
    const line = lines[i];

    // Code blocks
    if (line.trim().startsWith("```")) {
      const lang = line.trim().replace("```", "").trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const codeText = codeLines.join("\n");

      elements.push(
        <motion.div
          key={`code-${elementKey++}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`relative my-4 rounded-xl border overflow-hidden shadow-md transition-colors ${
            isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-950 border-slate-800"
          }`}
        >
          {lang && (
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{lang}</span>
            </div>
          )}
          <CopyButton text={codeText} />
          <pre className="p-4 overflow-x-auto text-sm leading-relaxed">
            <code className="text-slate-300 font-mono text-[13px]">{codeText}</code>
          </pre>
        </motion.div>
      );
      continue;
    }

    // Tables
    if (line.includes("|") && line.trim().startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }

      if (tableLines.length >= 2) {
        const headerCells = tableLines[0].split("|").filter(c => c.trim()).map(c => c.trim());
        const bodyRows = tableLines.slice(2).map(row =>
          row.split("|").filter(c => c.trim()).map(c => c.trim())
        );

        elements.push(
          <motion.div
            key={`table-${elementKey++}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className={`my-5 overflow-x-auto rounded-xl border shadow-sm transition-all duration-300 ${
              isDarkMode ? "border-[color:var(--shell-accent-soft)]/40 bg-[color:var(--shell-bg)]/60" : "border-[color:var(--shell-accent-soft)]/30 bg-white/70"
            }`}
          >
            <table className="w-full text-sm">
              <thead>
                <tr className={isDarkMode ? "bg-[color:var(--shell-accent-bg)]/50" : "bg-[color:var(--shell-accent-bg)]/20"}>
                  {headerCells.map((cell, ci) => (
                    <th key={ci} className={`px-4 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider transition-colors border-b ${
                      isDarkMode ? "text-slate-300 border-[color:var(--shell-accent-soft)]/30" : "text-slate-500 border-[color:var(--shell-accent-soft)]/20"
                    }`}>
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, ri) => (
                  <motion.tr
                    key={ri}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * ri }}
                    className={`border-b transition-colors ${
                      isDarkMode ? "border-[color:var(--shell-accent-soft)]/20 hover:bg-[color:var(--shell-accent-bg)]/30" : "border-slate-100 hover:bg-slate-50/30"
                    }`}
                  >
                    {row.map((cell, ci) => (
                      <td key={ci} className={`px-4 py-3 font-medium transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                        {renderInlineCode(cell)}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        );
        continue;
      }
    }

    // Headers
    if (line.startsWith("# ")) {
      elements.push(
        <motion.h1
          key={`h1-${elementKey++}`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-3xl md:text-4xl font-black tracking-tight mt-2 mb-6 transition-colors ${
            isDarkMode ? "text-white" : "text-slate-900"
          }`}
        >
          {line.replace("# ", "")}
        </motion.h1>
      );
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      elements.push(
        <motion.h2
          key={`h2-${elementKey++}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`text-xl font-extrabold mt-8 mb-4 flex items-center gap-2 transition-colors ${
            isDarkMode ? "text-slate-100" : "text-slate-800"
          }`}
        >
          <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[color:var(--shell-accent)] to-[color:var(--shell-accent-soft)]" />
          {line.replace("## ", "")}
        </motion.h2>
      );
      i++;
      continue;
    }

    if (line.startsWith("### ")) {
      elements.push(
        <motion.h3
          key={`h3-${elementKey++}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`text-lg font-bold mt-6 mb-3 transition-colors ${
            isDarkMode ? "text-slate-200" : "text-slate-800"
          }`}
        >
          {line.replace("### ", "")}
        </motion.h3>
      );
      i++;
      continue;
    }

    // Blockquotes (tips/notes)
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].replace(/^> /, ""));
        i++;
      }
      const quoteText = quoteLines.join(" ");
      const isKey = quoteText.startsWith("**Key");
      const isPractice = quoteText.startsWith("**Practice");
      const isRule = quoteText.startsWith("**Rule");

      const getBlockquoteStyle = () => {
        if (isPractice) {
          return isDarkMode 
            ? "bg-emerald-950/20 border-emerald-500 text-emerald-250" 
            : "bg-emerald-50/70 border-emerald-500 text-emerald-950";
        }
        if (isKey || isRule) {
          return isDarkMode 
            ? "bg-amber-950/20 border-amber-500 text-amber-250" 
            : "bg-amber-50/70 border-amber-500 text-amber-950";
        }
        return isDarkMode
          ? "bg-[color:var(--shell-accent-bg)]/30 border-[color:var(--shell-accent-soft)] text-slate-200"
          : "bg-[color:var(--shell-accent-bg)]/30 border-[color:var(--shell-accent)] text-slate-800";
      };

      elements.push(
        <motion.blockquote
          key={`quote-${elementKey++}`}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={`my-5 rounded-xl border-l-4 px-5 py-4 ${getBlockquoteStyle()}`}
        >
          <p className="text-sm leading-relaxed font-medium">{renderInlineFormatting(quoteText)}</p>
        </motion.blockquote>
      );
      continue;
    }

    // Unordered list items
    if (line.trim().startsWith("- ")) {
      const listItems: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        listItems.push(lines[i].trim().replace(/^- /, ""));
        i++;
      }
      elements.push(
        <ul key={`ul-${elementKey++}`} className="my-3 space-y-2">
          {listItems.map((item, li) => (
            <motion.li
              key={li}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * li }}
              className={`flex items-start gap-2 text-sm leading-relaxed font-medium transition-colors ${
                isDarkMode ? "text-slate-300" : "text-slate-600"
              }`}
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-500" />
              <span>{renderInlineFormatting(item)}</span>
            </motion.li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list items
    if (/^\d+\.\s/.test(line.trim())) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s/, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${elementKey++}`} className="my-3 space-y-2">
          {listItems.map((item, li) => (
            <motion.li
              key={li}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * li }}
              className={`flex items-start gap-3 text-sm leading-relaxed font-medium transition-colors ${
                isDarkMode ? "text-slate-300" : "text-slate-600"
              }`}
            >
              <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold mt-0.5 transition-colors bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">
                {li + 1}
              </span>
              <span>{renderInlineFormatting(item)}</span>
            </motion.li>
          ))}
        </ol>
      );
      continue;
    }

    // Checkbox list items
    if (line.trim().startsWith("- [ ]") || line.trim().startsWith("- [x]")) {
      const checkItems: { text: string; checked: boolean }[] = [];
      while (i < lines.length && (lines[i].trim().startsWith("- [ ]") || lines[i].trim().startsWith("- [x]"))) {
        const checked = lines[i].trim().startsWith("- [x]");
        const text = lines[i].trim().replace(/^- \[.\] /, "");
        checkItems.push({ text, checked });
        i++;
      }
      elements.push(
        <ul key={`check-${elementKey++}`} className="my-3 space-y-2">
          {checkItems.map((item, li) => (
            <li key={li} className={`flex items-center gap-2 text-sm transition-colors ${
              isDarkMode ? "text-slate-300" : "text-slate-600"
            }`}>
              <span className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] transition-all ${
                item.checked 
                  ? (isDarkMode 
                      ? "bg-[#0c392b] border-[#106c50] text-[#34d399] font-bold" 
                      : "bg-emerald-100 border-emerald-300 text-emerald-700 font-bold") 
                  : (isDarkMode 
                      ? "border-slate-700 bg-slate-950 text-transparent" 
                      : "border-slate-300 bg-white text-transparent")
              }`}>
                {item.checked && "✓"}
              </span>
              {renderInlineFormatting(item.text)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Regular paragraph
    elements.push(
      <motion.p
        key={`p-${elementKey++}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`text-sm leading-7 font-medium my-3 text-pretty transition-colors ${
          isDarkMode ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {renderInlineFormatting(line)}
      </motion.p>
    );
    i++;
  }

  return elements;
}

export function LessonContent({ lesson, isDarkMode = false }: { lesson: CourseLesson; isDarkMode?: boolean }) {
  const config = typeConfig[lesson.type] || typeConfig.theory;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-3xl mx-auto"
    >
      {/* Lesson Type Badge */}
      <div className="flex items-center gap-3 mb-6">
        <div
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest border"
          style={{ color: config.color, background: config.bg, borderColor: `${config.color}30` }}
        >
          <Icon size={12} />
          {config.label}
        </div>
        <span className={`text-[11px] font-bold transition-colors ${isDarkMode ? "text-slate-550" : "text-slate-400"}`}>
          ~{lesson.estimatedMinutes} min read
        </span>
      </div>

      {/* Content */}
      <div className="lesson-content">
        {renderMarkdownContent(lesson.content, isDarkMode)}
      </div>
    </motion.div>
  );
}
