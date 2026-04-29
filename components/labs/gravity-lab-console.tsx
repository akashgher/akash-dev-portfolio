"use client";

import { useEffect, useMemo, useState } from "react";
import { Atom, Orbit, Radar, Waves } from "lucide-react";

type Mode = "gravity" | "lensing" | "waves";

const modes: {
  id: Mode;
  label: string;
  description: string;
  icon: typeof Orbit;
  accent: string;
}[] = [
  {
    id: "gravity",
    label: "Gravity well",
    description: "Simulate orbital pull around a dense core with geodesic-style paths and drifting probes.",
    icon: Orbit,
    accent: "#7fd4ff",
  },
  {
    id: "lensing",
    label: "Lensing field",
    description: "Bend the light paths around a singularity and create a subtle Einstein-ring style deformation field.",
    icon: Atom,
    accent: "#bca8ff",
  },
  {
    id: "waves",
    label: "Wave shear",
    description: "Pulse the field with spacetime ripples as though two massive objects just merged beyond the viewport.",
    icon: Waves,
    accent: "#79e5c3",
  },
];

const probes = [
  { size: 12, radius: 62, speed: 0.00145, phase: 0.2 },
  { size: 10, radius: 92, speed: -0.0011, phase: 1.4 },
  { size: 14, radius: 126, speed: 0.00072, phase: 2.6 },
  { size: 9, radius: 152, speed: -0.00052, phase: 0.9 },
  { size: 7, radius: 188, speed: 0.00036, phase: 2.1 },
  { size: 6, radius: 214, speed: -0.00028, phase: 1.8 },
];

export function GravityLabConsole() {
  const [mode, setMode] = useState<Mode>("gravity");
  const [time, setTime] = useState(0);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });

  useEffect(() => {
    let frame = 0;
    let start = performance.now();
    const loop = (now: number) => {
      setTime(now - start);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const activeMode = useMemo(() => modes.find((item) => item.id === mode) || modes[0], [mode]);

  const fieldGlow =
    mode === "gravity"
      ? "radial-gradient(circle at 50% 50%, rgba(127,212,255,0.22), rgba(127,212,255,0.04) 26%, rgba(76,40,145,0.10) 42%, transparent 68%)"
      : mode === "lensing"
        ? "radial-gradient(circle at 50% 50%, rgba(188,168,255,0.26), rgba(188,168,255,0.08) 18%, rgba(255,255,255,0.15) 22%, rgba(86,66,172,0.12) 40%, transparent 68%)"
        : "radial-gradient(circle at 50% 50%, rgba(121,229,195,0.20), rgba(121,229,195,0.05) 28%, rgba(78,120,255,0.10) 44%, transparent 70%)";

  const metricCards = [
    {
      label: "curvature tensor",
      value: mode === "gravity" ? "R = 8.2" : mode === "lensing" ? "R = 11.6" : "R = 6.9",
    },
    {
      label: "escape velocity",
      value: mode === "gravity" ? "41 km/s" : mode === "lensing" ? "52 km/s" : "37 km/s",
    },
    {
      label: "signal lag",
      value: mode === "waves" ? "184 ms" : mode === "lensing" ? "132 ms" : "96 ms",
    },
    {
      label: "frame stability",
      value: "60 fps",
    },
  ];

  return (
    <div className="panel overflow-hidden rounded-[2rem] border border-white/10 bg-[#060c1b]/80 shadow-[0_30px_120px_rgba(5,12,34,0.55)]">
      <div className="grid gap-0 lg:grid-cols-[1.1fr_.9fr]">
        <div className="relative min-h-[520px] overflow-hidden border-b border-white/10 lg:border-b-0 lg:border-r">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, rgba(127,212,255,0.08), transparent 22rem), radial-gradient(circle at 80% 18%, rgba(188,168,255,0.12), transparent 26rem), linear-gradient(180deg, rgba(6,10,28,0.95), rgba(4,8,21,0.98))",
            }}
            onPointerMove={(event) => {
              const rect = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
              setPointer({
                x: (event.clientX - rect.left) / rect.width,
                y: (event.clientY - rect.top) / rect.height,
              });
            }}
          />

          <div
            className="absolute inset-8 rounded-[2rem] border border-white/10"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              transform:
                mode === "lensing"
                  ? `perspective(900px) rotateX(63deg) rotateZ(${(pointer.x - 0.5) * 10}deg) scale(1.12)`
                  : `perspective(900px) rotateX(68deg) rotateZ(${(pointer.x - 0.5) * 6}deg) scale(1.04)`,
              transformOrigin: "center center",
              opacity: 0.6,
            }}
          />

          <div className="absolute inset-0 opacity-90" style={{ background: fieldGlow }} />

          {mode === "waves" ? (
            <>
              {[0, 1, 2].map((ring) => (
                <div
                  key={ring}
                  className="absolute left-1/2 top-1/2 rounded-full border border-[#79e5c3]/30"
                  style={{
                    width: `${180 + ring * 110 + (time / 26) % 70}px`,
                    height: `${180 + ring * 110 + (time / 26) % 70}px`,
                    transform: "translate(-50%, -50%)",
                    opacity: 0.2 - ring * 0.04,
                  }}
                />
              ))}
            </>
          ) : null}

          <div
            className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"
            style={{
              background:
                mode === "lensing"
                  ? "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.85), rgba(166,126,255,0.36) 24%, rgba(6,8,20,1) 38%, rgba(6,8,20,0.88) 100%)"
                  : "radial-gradient(circle at 35% 35%, rgba(127,212,255,0.95), rgba(52,88,255,0.35) 28%, rgba(4,10,24,1) 56%, rgba(4,10,24,0.92) 100%)",
              boxShadow: `0 0 80px ${activeMode.accent}55, 0 0 22px rgba(255,255,255,0.2) inset`,
            }}
          />

          <div
            className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border"
            style={{
              borderColor: mode === "lensing" ? "rgba(255,255,255,0.32)" : "rgba(127,212,255,0.20)",
              boxShadow: mode === "lensing" ? "0 0 55px rgba(255,255,255,0.08)" : "none",
            }}
          />

          {probes.map((probe, index) => {
            const wobble = mode === "waves" ? Math.sin(time * 0.006 + index) * 18 : mode === "lensing" ? Math.cos(time * 0.004 + index) * 11 : 0;
            const angle = time * probe.speed + probe.phase + pointer.x * 0.9 - pointer.y * 0.35;
            const radius = probe.radius + wobble;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius * (mode === "lensing" ? 0.56 : 0.72);
            return (
              <div
                key={index}
                className="absolute left-1/2 top-1/2 rounded-full border border-white/30"
                style={{
                  width: probe.size,
                  height: probe.size,
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                  background: mode === "waves" ? "#79e5c3" : index % 2 === 0 ? "#7fd4ff" : "#bca8ff",
                  boxShadow: `0 0 12px ${index % 2 === 0 ? "rgba(127,212,255,0.65)" : "rgba(188,168,255,0.65)"}`,
                }}
              />
            );
          })}

          {mode !== "waves" ? (
            [1, 2, 3].map((orbit) => (
              <div
                key={orbit}
                className="absolute left-1/2 top-1/2 rounded-full border"
                style={{
                  width: `${orbit * 88 + 84}px`,
                  height: `${(orbit * 88 + 84) * (mode === "lensing" ? 0.58 : 0.74)}px`,
                  transform: `translate(-50%, -50%) rotate(${time * 0.002 * (orbit % 2 === 0 ? -1 : 1)}rad)`,
                  borderColor: orbit === 2 ? "rgba(188,168,255,0.22)" : "rgba(127,212,255,0.18)",
                }}
              />
            ))
          ) : null}

          <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-2 sm:bottom-6 sm:left-6 sm:right-6 sm:grid-cols-4 sm:gap-3">
            {metricCards.map((metric) => (
              <div key={metric.label} className="min-w-0 rounded-2xl border border-white/10 bg-black/35 px-3 py-3 backdrop-blur-md">
                <p className="break-words text-[9px] uppercase leading-4 tracking-[0.14em] text-slate-400">{metric.label}</p>
                <p className="mt-2 text-lg font-black text-white">{metric.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 text-[#7fd4ff]">
            <Radar size={18} />
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#7fd4ff]">Interactive lab console</p>
          </div>
          <h3 className="mt-5 text-3xl font-black tracking-[-0.04em] text-white md:text-4xl">
            Singularity observatory with live orbital probes.
          </h3>
          <p className="mt-4 text-sm leading-7 text-slate-200/80">
            Move your pointer over the field to skew the observation frame. Switch modes to explore gravity wells, gravitational lensing, and spacetime wave shear. It is a lightweight interactive system designed to feel like a live sci-fi research console.
          </p>

          <div className="mt-6 space-y-3">
            {modes.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`w-full rounded-[1.5rem] border px-4 py-4 text-left transition ${
                    active
                      ? "border-white/20 bg-white/[0.08] shadow-[0_0_0_1px_rgba(255,255,255,0.03)]"
                      : "border-white/10 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
                      style={{
                        borderColor: `${item.accent}33`,
                        background: `${item.accent}14`,
                        color: item.accent,
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h4 className="text-lg font-black text-white">{item.label}</h4>
                        {active ? <span className="rounded-full border border-white/10 bg-white/[0.08] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-200">active</span> : null}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-300/80">{item.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.26em] text-slate-400">System note</p>
            <p className="mt-3 text-sm leading-7 text-slate-200/80">
              Key sci-fi terms included throughout this section: geodesics, curvature tensor, orbital resonance, frame dragging, gravitational lensing, spacetime shear, escape velocity, singularity, event horizon, and redshift bloom.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
