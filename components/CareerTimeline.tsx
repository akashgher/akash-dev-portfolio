"use client";

import { useState, useEffect, useRef } from "react";
import { Syne, DM_Sans } from "next/font/google";

/* ── Fonts ──────────────────────────────────────────────── */
const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

/* ── Types ──────────────────────────────────────────────── */
type TimelineType = "work" | "milestone" | "education";

export interface TimelineEntry {
  year: string;
  role: string;
  company: string;
  type: TimelineType;
  tags: string[];
  summary: string;
  metric: string;
}

/* ── Data ───────────────────────────────────────────────── */
const timelineData: TimelineEntry[] = [
  {
    year: "2024",
    role: "Senior Frontend Engineer",
    company: "Sky Labs",
    type: "work",
    tags: ["Next.js", "TypeScript", "AI"],
    summary:
      "Built Sky AI Portfolio — a cinematic command-center portfolio with an AI chat interface, 9 vibe themes, and offline fallback mode.",
    metric: "10k+ visitors / month",
  },
  {
    year: "2023",
    role: "Full Stack Developer",
    company: "Freelance",
    type: "work",
    tags: ["React", "Node.js", "PostgreSQL"],
    summary:
      "Delivered 6 client projects ranging from SaaS dashboards to e-commerce platforms with custom CMS integrations.",
    metric: "6 projects shipped",
  },
  {
    year: "2022",
    role: "Open Source Contributor",
    company: "GitHub",
    type: "milestone",
    tags: ["OSS", "React", "DX"],
    summary:
      "Merged 12 pull requests to popular open source repos including UI libraries and developer tooling.",
    metric: "1.2k GitHub stars",
  },
  {
    year: "2021",
    role: "Frontend Developer",
    company: "TechCorp Inc.",
    type: "work",
    tags: ["Vue.js", "CSS", "Figma"],
    summary:
      "Led redesign of the customer dashboard, reducing support tickets by 35% through improved UX and onboarding flows.",
    metric: "35% fewer tickets",
  },
  {
    year: "2020",
    role: "CS Degree",
    company: "University",
    type: "education",
    tags: ["Algorithms", "Systems", "AI"],
    summary:
      "Graduated with distinction. Final year project: a real-time collaborative code editor using WebSockets and OT.",
    metric: "First class honours",
  },
  {
    year: "2019",
    role: "First Freelance Project",
    company: "Self-employed",
    type: "milestone",
    tags: ["HTML", "CSS", "JS"],
    summary:
      "Built a local restaurant's website and booking system. Charged ₹5,000. Learned more in 2 weeks than a semester.",
    metric: "First paid project",
  },
];

/* ── Config ─────────────────────────────────────────────── */
const typeConfig: Record<TimelineType, { color: string; light: string; label: string }> = {
  work:      { color: "#7C6AF7", light: "#EAE8FF", label: "Work" },
  milestone: { color: "#F27D52", light: "#FDEEE7", label: "Milestone" },
  education: { color: "#2BA87E", light: "#E0F5EE", label: "Education" },
};

/* ── Expandable detail card ─────────────────────────────── */
function DetailCard({ item, accent }: { item: TimelineEntry; accent: typeof typeConfig[TimelineType] }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (innerRef.current) {
      setHeight(innerRef.current.scrollHeight);
    }
  }, [item]);

  return (
    <div
      style={{
        overflow: "hidden",
        transition: "max-height 0.4s cubic-bezier(0.22,1,0.36,1), opacity 0.35s ease",
        maxHeight: height,
        opacity: 1,
      }}
    >
      <div
        ref={innerRef}
        className="detail-card"
        style={{
          background: "#16151E",
          border: `0.5px solid ${accent.color}25`,
          borderRadius: 14,
          padding: "22px 24px 20px",
          marginTop: 8,
          marginBottom: 4,
        }}
      >
        {/* Top row: role + type badge */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <p className="section-label">Currently viewing</p>
            <p
              className={syne.className}
              style={{ fontSize: 18, fontWeight: 800, color: "#F0EEF8", letterSpacing: "-0.01em" }}
            >
              {item.role}
            </p>
            <p style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
              {item.company} · {item.year}
            </p>
          </div>
          <span
            className="tl-tag"
            style={{
              background: accent.light + "22",
              color: accent.color,
              border: `0.5px solid ${accent.color}44`,
            }}
          >
            {accent.label}
          </span>
        </div>

        {/* Summary */}
        <p style={{ fontSize: 13, color: "#A09CB8", lineHeight: 1.7, marginBottom: 16 }}>
          {item.summary}
        </p>

        {/* Tags + metric */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            {item.tags.map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
          <div style={{ textAlign: "right" }}>
            <p className="section-label">Key result</p>
            <p
              className={syne.className}
              style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: accent.color, transition: "color 0.4s" }}
            >
              {item.metric}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main Component ─────────────────────────────────────── */
export function CareerTimeline() {
  const [active, setActive] = useState<number | null>(0);
  const [visible, setVisible] = useState<number[]>([]);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const toggle = (i: number) => {
    setActive((prev) => (prev === i ? null : i));
  };

  useEffect(() => {
    const observers = timelineData.map((_, i) => {
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible((v) => [...new Set([...v, i])]);
          }
        },
        { threshold: 0.3 },
      );
      if (itemRefs.current[i]) obs.observe(itemRefs.current[i]!);
      return obs;
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  /* Determine header accent from the currently open card (or default to work purple) */
  const headerAccent = active !== null ? typeConfig[timelineData[active].type].color : "#7C6AF7";

  return (
    <div className={dmSans.className} style={{ color: "#E8E6F0" }}>
      {/* Scoped styles */}
      <style>{`
        .tl-tag{display:inline-flex;align-items:center;font-size:11px;font-weight:500;padding:3px 10px;border-radius:20px;letter-spacing:0.04em}
        .tl-dot{width:14px;height:14px;border-radius:50%;border:2.5px solid #0D0D12;cursor:pointer;transition:transform 0.25s cubic-bezier(.22,1,.36,1),box-shadow 0.25s;flex-shrink:0}
        .tl-dot:hover{transform:scale(1.35)}
        .tl-dot.active{transform:scale(1.5);box-shadow:0 0 0 4px rgba(255,255,255,0.08)}
        .tl-row{display:flex;align-items:flex-start;gap:20px;padding:12px 0;cursor:pointer;transition:opacity 0.2s}
        .tl-row:hover .tl-row-text{color:#E8E6F0}
        .tl-row-text{font-size:13px;color:#888;transition:color 0.2s;line-height:1.4}
        .tl-row-text.active{color:#E8E6F0}
        .tl-row-year{font-size:11px;color:#555;min-width:36px;padding-top:1px}
        .section-label{font-size:11px;font-weight:600;letter-spacing:0.1em;color:#444;text-transform:uppercase;margin-bottom:4px}
        .chip{display:inline-block;font-size:10px;padding:3px 9px;border-radius:20px;background:#1E1D28;border:0.5px solid #2E2D3E;color:#888;margin:3px 3px 3px 0;font-weight:500}
        .tl-line{width:1.5px;background:linear-gradient(to bottom,transparent,#2A2838 15%,#2A2838 85%,transparent);flex-shrink:0;align-self:stretch;margin-left:6px}
        .tl-collapse{max-height:0;opacity:0;overflow:hidden;transition:max-height 0.35s cubic-bezier(.22,1,.36,1),opacity 0.3s ease}
      `}</style>

      {/* Header */}
      <div style={{ maxWidth: 640, margin: "0 auto 48px" }}>
        <p
          className={syne.className}
          style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "#555", textTransform: "uppercase", marginBottom: 10 }}
        >
          Career Journey
        </p>
        <h2
          className={syne.className}
          style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, color: "#F0EEF8" }}
        >
          From first<br />
          <span style={{ color: headerAccent, transition: "color 0.4s" }}>₹5k project</span><br />
          to Senior Eng.
        </h2>
      </div>

      {/* Timeline */}
      <div style={{ maxWidth: 640, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr", gap: 0 }}>
        <div style={{ position: "relative" }}>
          {timelineData.map((d, i) => {
            const c = typeConfig[d.type];
            const isActive = active === i;

            return (
              <div
                key={d.year + d.role}
                ref={(el) => { itemRefs.current[i] = el; }}
                style={{
                  display: "flex",
                  gap: 0,
                  opacity: visible.includes(i) ? 1 : 0,
                  transform: visible.includes(i) ? "none" : "translateX(-10px)",
                  transition: `opacity 0.4s ${i * 0.07}s, transform 0.4s ${i * 0.07}s`,
                }}
              >
                {/* Dot + line column */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 26, flexShrink: 0 }}>
                  <div
                    className={`tl-dot${isActive ? " active" : ""}`}
                    style={{ background: isActive ? c.color : `${c.color}88`, marginTop: 14 }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${d.role}`}
                    onClick={() => toggle(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); }
                    }}
                  />
                  {i < timelineData.length - 1 && (
                    <div className="tl-line" style={{ flex: 1, minHeight: isActive ? 0 : 28 }} />
                  )}
                </div>

                {/* Row content + expandable card */}
                <div style={{ flex: 1, paddingBottom: isActive ? 8 : 0 }}>
                  {/* Clickable row */}
                  <div
                    className="tl-row"
                    role="button"
                    tabIndex={0}
                    onClick={() => toggle(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); }
                    }}
                  >
                    <span className={`tl-row-year ${syne.className}`}>{d.year}</span>
                    <div style={{ flex: 1 }}>
                      <p
                        className={`tl-row-text${isActive ? " active" : ""}`}
                        style={{ fontWeight: isActive ? 500 : 400 }}
                      >
                        {d.role}
                        <span style={{ color: "#444", marginLeft: 6 }}>@ {d.company}</span>
                      </p>
                    </div>
                    <span style={{ fontSize: 11, color: isActive ? c.color : "#333", fontWeight: 600, minWidth: 24, textAlign: "right", paddingTop: 1 }}>
                      {isActive ? "●" : "○"}
                    </span>
                  </div>

                  {/* Expandable detail card */}
                  {isActive ? (
                    <DetailCard item={d} accent={c} />
                  ) : (
                    <div className="tl-collapse" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", paddingTop: 16, marginTop: 12, borderTop: "0.5px solid #1E1D28" }}>
          {(Object.entries(typeConfig) as [TimelineType, typeof typeConfig[TimelineType]][]).map(
            ([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#555" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: v.color }} />
                {v.label}
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
