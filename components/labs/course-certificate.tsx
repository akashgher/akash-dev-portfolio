"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Award, Download, Share2, ShieldCheck, Sparkles } from "lucide-react";

interface CourseCertificateProps {
  courseName: string;
  userName: string;
  completedAt: number;
  instructor: string;
  certificateId?: string;
  courseId?: string;
}

export function CourseCertificate({
  courseName,
  userName,
  completedAt,
  instructor,
  certificateId = "SKY-CERT-UNKNOWN",
  courseId = "UNKNOWN-COURSE",
}: CourseCertificateProps) {
  const certRef = useRef<HTMLDivElement>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  const dateStr = new Date(completedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Canvas confetti on mount
  useEffect(() => {
    const fireConfetti = async () => {
      try {
        const confettiModule = await import("canvas-confetti") as any;
        const confetti = confettiModule.default || confettiModule;
        
        // Initial burst
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#c084fc", "#38bdf8", "#34d399", "#f472b6", "#facc15"],
        });

        // Side cannons
        setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.65 },
            colors: ["#c084fc", "#38bdf8", "#34d399"],
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.65 },
            colors: ["#f472b6", "#facc15", "#c084fc"],
          });
        }, 300);
      } catch {
        // confetti not available
      }
    };

    if (showConfetti) {
      fireConfetti();
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  const handleDownload = async () => {
    if (!certRef.current) return;
    
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = 1200;
      canvas.height = 800;

      // Background
      const grad = ctx.createLinearGradient(0, 0, 1200, 800);
      grad.addColorStop(0, "#0f0a1a");
      grad.addColorStop(0.5, "#1a1033");
      grad.addColorStop(1, "#0f0a1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 800);

      // Border
      ctx.strokeStyle = "rgba(192, 132, 252, 0.4)";
      ctx.lineWidth = 3;
      ctx.strokeRect(40, 40, 1120, 720);

      // Inner border
      ctx.strokeStyle = "rgba(192, 132, 252, 0.15)";
      ctx.lineWidth = 1;
      ctx.strokeRect(55, 55, 1090, 690);

      // Title
      ctx.fillStyle = "#c084fc";
      ctx.font = "bold 14px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CERTIFICATE OF COMPLETION", 600, 130);

      // Award icon
      ctx.fillStyle = "#facc15";
      ctx.font = "60px serif";
      ctx.fillText("🏆", 600, 210);

      // Course name
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px Inter, sans-serif";
      ctx.fillText(courseName, 600, 290);

      // Divider
      const divGrad = ctx.createLinearGradient(300, 0, 900, 0);
      divGrad.addColorStop(0, "transparent");
      divGrad.addColorStop(0.5, "rgba(192, 132, 252, 0.5)");
      divGrad.addColorStop(1, "transparent");
      ctx.strokeStyle = divGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(300, 320);
      ctx.lineTo(900, 320);
      ctx.stroke();

      // Presented to
      ctx.fillStyle = "#94a3b8";
      ctx.font = "14px Inter, sans-serif";
      ctx.fillText("This certifies that", 600, 370);

      // User name
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 40px Inter, sans-serif";
      ctx.fillText(userName, 600, 430);

      // Description
      ctx.fillStyle = "#94a3b8";
      ctx.font = "14px Inter, sans-serif";
      ctx.fillText(`has successfully completed the course`, 600, 490);

      // Date & Instructor
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 14px Inter, sans-serif";
      ctx.fillText(`Completed on: ${dateStr}     |     Instructor: ${instructor}`, 600, 560);

      // Verification Details Box (drawn on Canvas)
      ctx.strokeStyle = "rgba(192, 132, 252, 0.2)";
      ctx.lineWidth = 1;
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.fillRect(350, 600, 500, 90);
      ctx.strokeRect(350, 600, 500, 90);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px monospace";
      ctx.fillText("GENUINE CERTIFICATION VERIFICATION DETAILS", 600, 620);
      
      ctx.fillStyle = "#a78bfa";
      ctx.font = "bold 11px monospace";
      ctx.fillText(`Certificate ID: ${certificateId}`, 600, 642);
      ctx.fillText(`Course ID: ${courseId}`, 600, 658);

      ctx.fillStyle = "#34d399";
      ctx.font = "bold 10px Inter, sans-serif";
      ctx.fillText("✓ VERIFIED SECURE & ORIGINAL", 600, 678);

      // Akash Labs branding
      ctx.fillStyle = "rgba(148, 163, 184, 0.2)";
      ctx.font = "10px Inter, sans-serif";
      ctx.fillText("Akash Interactive Labs Certification", 600, 755);

      // Download
      const link = document.createElement("a");
      link.download = `certificate-${courseName.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Failed to generate certificate image", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center w-full"
    >
      {/* Certificate Card */}
      <div
        ref={certRef}
        className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
      >
        {/* Animated glow border */}
        <div className="absolute inset-0 rounded-3xl p-[2px] bg-gradient-to-br from-purple-500 via-pink-500 to-amber-400">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500 via-pink-500 to-amber-400 blur-xl opacity-30 animate-pulse" />
        </div>

        <div className="relative rounded-3xl bg-gradient-to-br from-[#0f0a1a] via-[#1a1033] to-[#0f0a1a] p-8 md:p-12 border border-purple-500/30">
          {/* Decorative corners */}
          <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-purple-500/40 rounded-tl-lg" />
          <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-purple-500/40 rounded-tr-lg" />
          <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-purple-500/40 rounded-bl-lg" />
          <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-purple-500/40 rounded-br-lg" />

          <div className="text-center">
            {/* Header */}
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-purple-400"
            >
              Certificate of Completion
            </motion.p>

            {/* Trophy */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
              className="my-5"
            >
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border border-amber-500/20">
                <Award size={32} className="text-amber-400" />
              </div>
            </motion.div>

            {/* Course Name */}
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-2xl md:text-3xl font-black text-white tracking-tight"
            >
              {courseName}
            </motion.h2>

            {/* Divider */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="my-5 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"
            />

            {/* Presented To */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                This certifies that
              </p>
              <p className="mt-2 text-2xl md:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-200 to-white">
                {userName}
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-3 text-xs text-slate-400"
            >
              has successfully completed all modules and requirements
            </motion.p>

            {/* Date & Instructor */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-500"
            >
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-600">Date Completed</p>
                <p className="mt-1 font-bold text-slate-300">{dateStr}</p>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-600">Instructor</p>
                <p className="mt-1 font-bold text-slate-300">{instructor}</p>
              </div>
            </motion.div>

            {/* VERIFICATION DETAIL CARD SECTION */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="mt-8 border border-purple-500/25 bg-black/40 rounded-2xl p-4 text-left max-w-md mx-auto relative overflow-hidden"
            >
              <div className="absolute right-3 top-3 text-emerald-400 opacity-20">
                <ShieldCheck size={48} />
              </div>
              
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-purple-500/10 text-[9px] font-extrabold uppercase tracking-widest text-slate-500">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>Genuine Certification Details</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Certificate ID</span>
                  <span className="font-mono font-bold text-purple-300 select-all">{certificateId}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Course ID</span>
                  <span className="font-mono font-bold text-purple-300">{courseId}</span>
                </div>
              </div>
              
              <div className="mt-2 pt-2 border-t border-purple-500/10 text-[9px] text-center text-slate-500">
                Verify this certificate at: <span className="font-mono text-purple-400">/labs?verify={certificateId}</span>
              </div>
            </motion.div>

            {/* Branding */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.3 }}
              className="mt-6 text-[9px] text-slate-600 tracking-wider"
            >
              Akash Interactive Labs • Powered by IndexedDB
            </motion.p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4 }}
        className="flex gap-3 mt-6"
      >
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 rounded-full bg-purple-600 border border-purple-500 px-5 py-2.5 text-xs font-black text-white hover:bg-purple-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-purple-600/20"
        >
          <Download size={14} />
          Download Certificate
        </button>
        <button
          onClick={() => setShowConfetti(true)}
          className="flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/10 px-5 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.1] active:scale-[0.98] transition-all"
        >
          <Sparkles size={14} className="text-purple-400" />
          Celebrate Again
        </button>
      </motion.div>
    </motion.div>
  );
}
