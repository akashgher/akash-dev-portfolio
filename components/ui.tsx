"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent)] px-5 py-3 text-sm font-bold text-[color:var(--shell-accent-contrast)] transition hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[color:var(--shell-accent-soft)]",
        className
      )}
      {...props}
    />
  );
}

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "panel rounded-[1.75rem] p-6 transition duration-300 hover:border-[color:var(--shell-accent-soft)] hover:shadow-glow",
        className
      )}
      {...props}
    />
  );
}

export function NavLink({ href, children, icon }: { href: string; children: ReactNode; icon?: ReactNode }) {
  const pathname = usePathname();
  const isActive = href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <Link
      className={cn(
        "nav-link",
        isActive && "nav-link-active"
      )}
      href={href}
      title={typeof children === "string" ? children : undefined}
    >
      {icon}
      <span className={icon ? "hidden lg:inline" : ""}>{children}</span>
    </Link>
  );
}

export function Badge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300", className)}>
      {children}
    </span>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-xs font-bold uppercase tracking-[0.34em] text-orbit", className)}>
      {children}
    </p>
  );
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn("w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-cyan-600 dark:focus:border-electric/60 focus:bg-white dark:focus:bg-white/15", className)}
      {...props}
    />
  );
}

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn("w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-cyan-600 dark:focus:border-electric/60 focus:bg-white dark:focus:bg-white/15", className)}
      {...props}
    />
  );
}
