"use client";

import Image from "next/image";
import { User } from "lucide-react";
import { useState } from "react";
import { Badge } from "./ui";

export function AuthorBadge() {
  const [error, setError] = useState(false);

  return (
    <Badge className="flex items-center gap-1.5 bg-white/[0.04] text-slate-400 pl-1">
      <div className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full border border-white/20 bg-white/5 grid place-items-center">
        {!error ? (
          <Image 
            src="/sky-avatar.png" 
            alt="Sky" 
            fill 
            className="object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <User size={10} className="text-slate-500" />
        )}
      </div>
      by sky
    </Badge>
  );
}
