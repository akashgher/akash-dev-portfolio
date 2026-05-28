"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShoppingCart, Heart, Check, Loader2 } from "lucide-react";
import { skyDB } from "@/lib/idb";
import type { Product } from "@/lib/content";
import { cn } from "@/lib/utils";

interface ProductInteractiveActionsProps {
  product: Product;
  selectedTier?: string | null;
}

export function ProductInteractiveActions({ product, selectedTier }: ProductInteractiveActionsProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [isInCart, setIsInCart] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [isSaveLoading, setIsSaveLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Helper to determine if the user has an active session (Google, local account, or guest mode)
  const checkIsLoggedIn = (): boolean => {
    if (session) return true;
    if (typeof window !== "undefined") {
      const isLocalUser = localStorage.getItem("sky_local_user") !== null;
      const isGuest = localStorage.getItem("sky_guest_session") === "true";
      return isLocalUser || isGuest;
    }
    return false;
  };

  // Sync state from IndexedDB
  const syncLocalState = async () => {
    try {
      const [cartItems, favoriteItems] = await Promise.all([
        skyDB.getCart(),
        skyDB.getAllFavorites(),
      ]);

      const cartMatch = cartItems.some((item) => item.id === product.id || item.slug === product.slug);
      const favoriteMatch = favoriteItems.some((item) => item.id === product.id || item.slug === product.slug);

      setIsInCart(cartMatch);
      setIsSaved(favoriteMatch);
    } catch (e) {
      console.error("Failed to sync local data for product", e);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    syncLocalState();

    // Listen to changes to IndexedDB from other components
    const handleDBUpdate = () => {
      syncLocalState();
    };

    if (typeof window !== "undefined") {
      window.addEventListener("sky-db-update", handleDBUpdate);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("sky-db-update", handleDBUpdate);
      }
    };
  }, [product.id, product.slug]);

  const handleCartClick = async () => {
    if (!checkIsLoggedIn()) {
      router.push("/login");
      return;
    }

    setIsCartLoading(true);
    try {
      if (isInCart) {
        await skyDB.removeFromCart(product.id || product.slug);
        setIsInCart(false);
      } else {
        let finalPrice = product.priceCents;
        let finalTitle = product.title;

        if (selectedTier && product.licenseTiers) {
          const tierData = product.licenseTiers.find((t) => t.name === selectedTier);
          if (tierData) {
            finalPrice = tierData.priceCents;
            finalTitle = `${product.title} - ${tierData.name} License`;
          }
        }

        await skyDB.addToCart({
          id: product.id || product.slug,
          title: finalTitle,
          priceCents: finalPrice,
          currency: product.currency,
          slug: product.slug,
          tierName: selectedTier || null,
          image: product.previewImages?.[0] || "",
          timestamp: Date.now(),
        });
        setIsInCart(true);
      }
    } catch (e) {
      console.error("Cart action failed", e);
    } finally {
      setIsCartLoading(false);
    }
  };

  const handleSaveClick = async () => {
    if (!checkIsLoggedIn()) {
      router.push("/login");
      return;
    }

    setIsSaveLoading(true);
    try {
      if (isSaved) {
        await skyDB.deleteFavorite(product.id || product.slug);
        setIsSaved(false);
      } else {
        await skyDB.saveFavorite({
          id: product.id || product.slug,
          title: product.title,
          priceCents: product.priceCents,
          currency: product.currency,
          slug: product.slug,
          image: product.previewImages?.[0] || "",
          timestamp: Date.now(),
        });
        setIsSaved(true);
      }
    } catch (e) {
      console.error("Save action failed", e);
    } finally {
      setIsSaveLoading(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center gap-3">
        <div className="h-10 w-28 rounded-full border border-white/5 bg-white/[0.02] animate-pulse" />
        <div className="h-10 w-10 rounded-full border border-white/5 bg-white/[0.02] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Add to Cart Button */}
      <button
        type="button"
        onClick={handleCartClick}
        disabled={isCartLoading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-black transition-all duration-300 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50",
          isInCart
            ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)] shadow-glow"
            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-[#ffcf70]/40 hover:bg-[#ffcf70]/10 hover:text-[#ffcf70]"
        )}
      >
        {isCartLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : isInCart ? (
          <Check size={16} />
        ) : (
          <ShoppingCart size={16} />
        )}
        <span>{isInCart ? "In Cart" : "Add to Cart"}</span>
      </button>

      {/* Save Button */}
      <button
        type="button"
        onClick={handleSaveClick}
        disabled={isSaveLoading}
        title={isSaved ? "Saved to Profile" : "Save to Profile"}
        className={cn(
          "inline-flex items-center justify-center h-[46px] w-[46px] rounded-full border transition-all duration-300 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50",
          isSaved
            ? "border-rose-500/20 bg-rose-500/10 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.15)]"
            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
        )}
      >
        {isSaveLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Heart size={16} className={cn(isSaved ? "fill-rose-500 text-rose-500" : "")} />
        )}
      </button>
    </div>
  );
}
