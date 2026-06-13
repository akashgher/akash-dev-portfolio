"use client";

import { useFormStatus } from "react-dom";
import { useState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export function SaveConfigButton() {
  const { pending } = useFormStatus();
  const [saved, setSaved] = useState(false);
  const prevPending = useRef(false);

  // Detect transition from pending → not pending = save complete
  useEffect(() => {
    if (prevPending.current && !pending) {
      setSaved(true);
      const timer = setTimeout(() => setSaved(false), 3000);
      return () => clearTimeout(timer);
    }
    prevPending.current = pending;
  }, [pending]);

  return (
    <div className="flex items-center gap-3">
      {saved && (
        <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400 animate-in fade-in slide-in-from-right-2 duration-300">
          <CheckCircle2 size={16} />
          Saved!
        </span>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-electric px-6 py-3 text-sm font-black text-[#041219] transition hover:bg-white disabled:opacity-60 disabled:cursor-wait"
      >
        {pending ? (
          <span className="flex items-center gap-2">
            <Loader2 size={16} className="animate-spin" />
            Saving…
          </span>
        ) : (
          "Save site configuration"
        )}
      </button>
    </div>
  );
}
