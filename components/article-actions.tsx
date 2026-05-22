"use client";

import { useState, useEffect } from "react";
import { Link2, Printer, Check, Bookmark, Loader2 } from "lucide-react";
import { Badge } from "./ui";
import { skyDB } from "@/lib/idb";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";

interface ArticleActionsProps {
  title: string;
  slug?: string;
  type?: "blogs" | "writings" | "casestudies";
  summary?: string;
}

export function ArticleActions({ title, slug, type, summary }: ArticleActionsProps) {
  const [copied, setCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaveLoading, setIsSaveLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const router = useRouter();
  const { data: session } = useSession();

  const checkIsLoggedIn = (): boolean => {
    if (session) return true;
    if (typeof window !== "undefined") {
      const isLocalUser = localStorage.getItem("sky_local_user") !== null;
      const isGuest = localStorage.getItem("sky_guest_session") === "true";
      return isLocalUser || isGuest;
    }
    return false;
  };

  useEffect(() => {
    if (!slug) {
      setIsLoaded(true);
      return;
    }

    const syncSavedState = async () => {
      try {
        const saved = await skyDB.getAllSavedPosts();
        setIsSaved(saved.some((item) => item.slug === slug || item.id === slug));
      } catch (e) {
        console.error("Failed to check saved post state", e);
      } finally {
        setIsLoaded(true);
      }
    };

    syncSavedState();

    const handleDBUpdate = () => {
      syncSavedState();
    };

    window.addEventListener("sky-db-update", handleDBUpdate);
    return () => {
      window.removeEventListener("sky-db-update", handleDBUpdate);
    };
  }, [slug]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const savePdf = () => {
    window.print();
  };

  const handleSaveArticle = async () => {
    if (!slug || !type) return;

    if (!checkIsLoggedIn()) {
      router.push("/login");
      return;
    }

    setIsSaveLoading(true);
    try {
      if (isSaved) {
        await skyDB.deleteSavedPost(slug);
        setIsSaved(false);
      } else {
        await skyDB.savePost({
          id: slug,
          slug,
          title,
          type,
          summary: summary || "",
          timestamp: Date.now(),
        });
        setIsSaved(true);
      }
    } catch (e) {
      console.error("Failed to save post", e);
    } finally {
      setIsSaveLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 no-print">
      {slug && type && (
        <button
          onClick={handleSaveArticle}
          disabled={!isLoaded || isSaveLoading}
          className="group transition-transform active:scale-95 disabled:opacity-50"
        >
          <Badge
            className={cn(
              "h-7 px-3 flex items-center gap-1.5 text-[10px] font-bold tracking-tight transition-all duration-300 border",
              isSaved
                ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
                : "border-amber-500/20 bg-amber-500/5 text-amber-300 hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-200"
            )}
          >
            {isSaveLoading ? (
              <Loader2 size={11} className="animate-spin" />
            ) : (
              <Bookmark size={11} className={cn("transition-transform group-hover:scale-110", isSaved ? "fill-amber-400" : "")} />
            )}
            <span>{isSaved ? "Saved" : "Save Article"}</span>
          </Badge>
        </button>
      )}

      <button onClick={copyLink} className="group transition-transform active:scale-95">
        <Badge
          className={`h-7 px-3 flex items-center gap-1.5 text-[10px] font-bold tracking-tight transition-all duration-300 border ${
            copied
              ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
              : "border-violet-500/20 bg-violet-500/5 text-violet-300 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-200"
          }`}
        >
          {copied ? <Check size={11} className="animate-in zoom-in duration-300" /> : <Link2 size={11} className="group-hover:rotate-[-15deg] transition-transform" />}
          <span>{copied ? "Copied!" : "Copy link"}</span>
        </Badge>
      </button>

      <button onClick={savePdf} className="group transition-transform active:scale-95">
        <Badge className="h-7 px-3 flex items-center gap-1.5 text-[10px] font-bold tracking-tight border border-blue-500/20 bg-blue-500/5 text-blue-300 transition-all duration-300 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-200">
          <Printer size={11} className="group-hover:translate-y-0.5 transition-transform" />
          <span>Print / Save as PDF</span>
        </Badge>
      </button>
    </div>
  );
}
