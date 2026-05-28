"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { skyDB, type QuickNote, type ProjectIdea, type ToDoItem } from "@/lib/idb";
import { 
  User, 
  Heart, 
  Bookmark, 
  ShoppingCart, 
  StickyNote,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Edit3,
  X,
  Save,
  Check,
  LogOut,
  Loader2,
  MoreVertical,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Search,
  ArrowUpDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, money } from "@/lib/utils";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { pullFromCloud, pushToCloud } from "@/lib/sync";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { GuestProfileClient } from "@/components/profile/GuestProfileClient";

const CURATED_COVERS = [
  { id: "purple", name: "Purple Abstract", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800" },
  { id: "blue", name: "Blue Cosmic", url: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=800" },
  { id: "dark", name: "Dark Mesh", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800" },
  { id: "cyber", name: "Cyber City", url: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?q=80&w=800" },
  { id: "emerald", name: "Emerald Glass", url: "https://images.unsplash.com/photo-1618005198143-e528346d9a9f?q=80&w=800" },
  { id: "aurora", name: "Midnight Aurora", url: "gradient-aurora" },
  { id: "horizon", name: "Emerald Horizon", url: "gradient-horizon" },
  { id: "cyberpunk", name: "Cyberpunk Core", url: "gradient-cyberpunk" }
];

const getCoverStyle = (coverImg?: string) => {
  if (!coverImg) return { background: "rgba(255,255,255,0.02)" };
  if (coverImg === "gradient-aurora") return { background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311042 100%)" };
  if (coverImg === "gradient-horizon") return { background: "linear-gradient(135deg, #064e3b 0%, #022c22 50%, #0b5345 100%)" };
  if (coverImg === "gradient-cyberpunk") return { background: "linear-gradient(135deg, #701a75 0%, #4c0519 50%, #1c1917 100%)" };
  return { backgroundImage: `url(${coverImg})`, backgroundSize: "cover", backgroundPosition: "center" };
};

const MOBILE_PORTRAIT_MQ = "(max-width: 768px) and (orientation: portrait)";

const THEME_CLASSES = {
  obsidian: {
    panel: "bg-slate-950/85 border-white/10 text-slate-300",
    grid: "bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:1.25rem_1.25rem]",
    title: "text-white",
    body: "prose-invert text-slate-300",
    tocLink: "text-slate-400 hover:text-white hover:bg-white/5",
    tocLinkActive: "text-[color:var(--shell-accent)] bg-white/5 border-l-2 border-[color:var(--shell-accent)]",
    textarea: "bg-black/40 border-white/20 text-white focus:border-[color:var(--shell-accent)] font-mono focus:ring-1 focus:ring-[color:var(--shell-accent)]/20",
    label: "text-slate-500",
    tocBox: "bg-white/[0.02] border-white/5",
    btnSecondary: "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10",
  },
  parchment: {
    panel: "bg-[#FAF8F5] border-[#dcd6cd] text-[#4a4742] shadow-2xl",
    grid: "bg-[linear-gradient(rgba(190,180,160,0.12)_1px,transparent_1px)] [background-size:100%_2.2rem]",
    title: "text-[#2c2a27] font-serif font-black",
    body: "prose-neutral text-[#4a4742] markdown-parchment-body",
    tocLink: "text-[#6c6760] hover:text-[#2c2a27] hover:bg-[#ebdcc7]/40",
    tocLinkActive: "text-amber-800 bg-[#ebdcc7]/60 border-l-2 border-amber-700 font-bold",
    textarea: "bg-[#F5F1EA] border-[#c8bfae] text-[#2c2a27] focus:border-amber-700 font-serif leading-[2.2rem] placeholder-[#8c8579] focus:ring-1 focus:ring-amber-500/10",
    label: "text-[#8c8579]",
    tocBox: "bg-[#F5F1EA] border-[#c8bfae]",
    btnSecondary: "bg-[#F5F1EA] hover:bg-[#ebdcc7] text-[#4a4742] border-[#c8bfae]",
  },
  cyber: {
    panel: "bg-[#020617]/95 border-cyan-500/20 text-cyan-100 shadow-[0_0_50px_rgba(6,182,212,0.05)]",
    grid: "bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] [background-size:20px_20px]",
    title: "text-cyan-400 font-mono tracking-tight glow-text-cyan font-bold",
    body: "prose-cyan text-cyan-200 markdown-cyber-body",
    tocLink: "text-slate-400 hover:text-cyan-400 hover:bg-cyan-950/20",
    tocLinkActive: "text-cyan-400 bg-cyan-950/40 border-l-2 border-cyan-500 font-mono",
    textarea: "bg-black/80 border-cyan-500/30 text-cyan-300 focus:border-cyan-400 font-mono focus:ring-1 focus:ring-cyan-500/20",
    label: "text-cyan-600/80 font-mono",
    tocBox: "bg-cyan-950/10 border-cyan-500/10",
    btnSecondary: "bg-cyan-950/20 hover:bg-cyan-950/40 text-cyan-300 border-cyan-500/20",
  }
};

function parseMarkdown(text: string): string {
  if (!text) return "";
  
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers
  html = html.replace(/^### (.*?)$/gm, '<h5 class="text-sm font-black uppercase tracking-wider text-slate-200 mt-3 mb-1">$1</h5>');
  html = html.replace(/^## (.*?)$/gm, '<h4 class="text-base font-black text-slate-100 mt-4 mb-2 border-b border-white/10 pb-1">$1</h4>');
  html = html.replace(/^# (.*?)$/gm, '<h3 class="text-lg font-black text-white mt-4 mb-2">$1</h3>');

  // Blockquotes
  html = html.replace(/^&gt; (.*?)$/gm, '<blockquote class="border-l-4 border-emerald-500 pl-3 italic text-slate-400 my-2">$1</blockquote>');

  // Bullet Lists
  html = html.replace(/^\s*[-*+]\s+(.*?)$/gm, '<li class="list-disc ml-5 text-slate-300 text-sm my-0.5">$1</li>');

  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-white">$1</strong>');

  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');

  // Inline Code
  html = html.replace(/`(.*?)`/g, '<code class="bg-black/30 text-amber-300 px-1.5 py-0.5 rounded font-mono text-xs border border-white/5">$1</code>');

  // Paragraph blocks
  html = html.replace(/\n/g, '<br />');

  return html;
}

function parseMarkdownWithIds(text: string): string {
  if (!text) return "";
  
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  let headerCount = 0;
  
  html = html.replace(/^### (.*?)$/gm, (_, p1) => {
    headerCount++;
    const id = `header-${headerCount}-${p1.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return `<h5 id="${id}" class="text-sm font-black uppercase tracking-wider text-slate-200 mt-5 mb-2 scroll-mt-20">${p1}</h5>`;
  });

  html = html.replace(/^## (.*?)$/gm, (_, p1) => {
    headerCount++;
    const id = `header-${headerCount}-${p1.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return `<h4 id="${id}" class="text-base font-black text-slate-100 mt-6 mb-3 border-b border-white/10 pb-1.5 scroll-mt-20">${p1}</h4>`;
  });

  html = html.replace(/^# (.*?)$/gm, (_, p1) => {
    headerCount++;
    const id = `header-${headerCount}-${p1.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return `<h3 id="${id}" class="text-lg font-black text-white mt-8 mb-4 scroll-mt-20">${p1}</h3>`;
  });

  // Blockquotes
  html = html.replace(/^&gt; (.*?)$/gm, '<blockquote class="border-l-4 border-emerald-500 pl-4 italic text-slate-400 my-4 bg-emerald-500/5 py-2 pr-3 rounded-r-xl">$1</blockquote>');

  // Bullet Lists
  html = html.replace(/^\s*[-*+]\s+(.*?)$/gm, '<li class="list-disc ml-6 text-slate-300 text-sm my-1">$1</li>');

  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-white">$1</strong>');

  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');

  // Inline Code
  html = html.replace(/`(.*?)`/g, '<code class="bg-black/30 text-amber-300 px-1.5 py-0.5 rounded font-mono text-xs border border-white/5">$1</code>');

  // Paragraph blocks
  html = html.replace(/\n/g, '<br />');

  return html;
}

export function AccountClient({ user, profile, footerData }: { 
  user?: any;
  profile?: any;
  footerData?: { 
    siteName: string; 
    footerText: string; 
    footerLinks: { label: string; href: string }[] 
  } 
} = {}) {
  const [data, setData] = useState<any>({
    notes: [],
    todos: [],
    favorites: [],
    savedPosts: [],
    cart: [],
    settings: {}
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "notes" | "todos" | "cart" | "saved-products" | "saved-articles" | "settings">("overview");

  // Notes UI State
  const [isNotesSidebarOpen, setIsNotesSidebarOpen] = useState(false);
  const [notesSearch, setNotesSearch] = useState("");
  const [notesSort, setNotesSort] = useState<"newest" | "oldest" | "a-z">("newest");
  const [notesView, setNotesView] = useState<"grid" | "list">("grid");
  
  const { data: session } = useSession();
  const router = useRouter();
  const [localUser, setLocalUser] = useState<{ username: string; name: string } | null>(null);
  const [layoutStyle, setLayoutStyle] = useState<"saas" | "classic">("saas");
  const [isMobilePortrait, setIsMobilePortrait] = useState(false);

  const toggleLayout = () => {
    if (typeof window !== "undefined" && window.matchMedia(MOBILE_PORTRAIT_MQ).matches) return;
    const next = layoutStyle === "saas" ? "classic" : "saas";
    setLayoutStyle(next);
    localStorage.setItem("sky_dashboard_layout", next);
  };

  const [isSyncEnabled, setIsSyncEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      const savedPref = localStorage.getItem("sky_cloud_sync_enabled");
      if (savedPref !== null) return savedPref === "true";
    }
    return true;
  });

  const handleToggleSync = () => {
    const nextState = !isSyncEnabled;
    setIsSyncEnabled(nextState);
    localStorage.setItem("sky_cloud_sync_enabled", nextState.toString());
    
    if (nextState && user?.id) {
      const supabase = createClient();
      pullFromCloud(supabase, user.id);
    }
  };

  // Selected note for immersive reading
  const [selectedNote, setSelectedNote] = useState<QuickNote | null>(null);

  // Checkout states
  const [checkoutEmail, setCheckoutEmail] = useState("demo-checkout@sky.local");
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [checkoutSuccessOrders, setCheckoutSuccessOrders] = useState<any[] | null>(null);
  const [isCheckoutSuccessOpen, setIsCheckoutSuccessOpen] = useState(false);

  // Helper methods
  const getNoteTitle = (content: string) => {
    const firstHeader = content.match(/^#+\s+(.*?)$/m);
    if (firstHeader) return firstHeader[1];
    return content.split('\n')[0].substring(0, 40) + (content.length > 40 ? "..." : "");
  };

  const getNotePreview = (content: string) => {
    const plainText = content.replace(/[#*`>-]/g, "").trim();
    return plainText.substring(0, 80) + (plainText.length > 80 ? "..." : "");
  };

  const extractHeaders = (content: string): Array<{ id: string; text: string; level: number }> => {
    const lines = content.split('\n');
    const headers: Array<{ id: string; text: string; level: number }> = [];
    let headerCount = 0;

    lines.forEach(line => {
      const match = line.match(/^(#{1,3})\s+(.*?)$/);
      if (match) {
        headerCount++;
        const level = match[1].length;
        const text = match[2].trim();
        const id = `header-${headerCount}-${text.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        headers.push({ id, text, level });
      }
    });

    return headers;
  };

  const filteredAndSortedNotes = useMemo(() => {
    let result = [...data.notes];

    // Filter
    if (notesSearch.trim() !== "") {
      const q = notesSearch.toLowerCase();
      result = result.filter(n => {
        const title = (n.title || getNoteTitle(n.content)).toLowerCase();
        const content = n.content.toLowerCase();
        return title.includes(q) || content.includes(q);
      });
    }

    // Sort
    result.sort((a, b) => {
      if (notesSort === "newest") return b.timestamp - a.timestamp;
      if (notesSort === "oldest") return a.timestamp - b.timestamp;
      if (notesSort === "a-z") {
        const titleA = (a.title || getNoteTitle(a.content)).toLowerCase();
        const titleB = (b.title || getNoteTitle(b.content)).toLowerCase();
        return titleA.localeCompare(titleB);
      }
      return 0;
    });

    return result;
  }, [data.notes, notesSearch, notesSort]);

  const dashboardTabs = useMemo(() => [
    { id: "overview" as const, label: "Overview", shortLabel: "Overview" },
    { id: "notes" as const, label: `Notes (${data.notes.length})`, shortLabel: `Notes (${data.notes.length})` },
    { id: "todos" as const, label: `Focus List (${data.todos.length})`, shortLabel: "Tasks" },
    { id: "cart" as const, label: `Cart (${data.cart.length})`, shortLabel: "Cart", icon: ShoppingCart },
    { id: "saved-products" as const, label: `Liked Products (${data.favorites.length})`, shortLabel: "Liked", icon: Heart },
    { id: "saved-articles" as const, label: `Bookmarks (${data.savedPosts.length})`, shortLabel: "Saved", icon: Bookmark },
    { id: "settings" as const, label: "Settings", shortLabel: "Settings", icon: SlidersHorizontal },
  ], [data.notes.length, data.todos.length, data.cart.length, data.favorites.length, data.savedPosts.length]);

  // Edit States
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editCoverImg, setEditCoverImg] = useState("");
  const [readerTheme, setReaderTheme] = useState<'obsidian' | 'parchment' | 'cyber'>('obsidian');
  const currentTheme = THEME_CLASSES[readerTheme];

  // Modal States
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isTodoModalOpen, setIsTodoModalOpen] = useState(false);
  const [newNoteValue, setNewNoteValue] = useState("");
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteCoverImg, setNewNoteCoverImg] = useState("");
  const [newTodoValue, setNewTodoValue] = useState("");

  const loadLocalData = async () => {
    if (typeof window !== "undefined" && (window as any)._sky_loading_db) return;
    if (typeof window !== "undefined") (window as any)._sky_loading_db = true;

    try {
      const [notes, todos, favorites, savedPosts, cart, settings] = await Promise.all([
        skyDB.getAllNotes(),
        skyDB.getAllTodos(),
        skyDB.getAllFavorites(),
        skyDB.getAllSavedPosts(),
        skyDB.getCart(),
        skyDB.getAllSettings()
      ]);
      
      setData({ notes, todos, favorites, savedPosts, cart, settings });
    } catch (e) {
      console.error("AccountPage: Failed to load local data", e);
    } finally {
      setLoading(false);
      if (typeof window !== "undefined") (window as any)._sky_loading_db = false;
    }
  };

  useEffect(() => {
    loadLocalData();
    const stored = localStorage.getItem("sky_local_user");
    if (stored) {
      try {
        setLocalUser(JSON.parse(stored));
      } catch (e) {
        console.error("AccountPage: Failed to parse sky_local_user", e);
      }
    }

    const storedLayout = localStorage.getItem("sky_dashboard_layout");
    const portrait = window.matchMedia(MOBILE_PORTRAIT_MQ).matches;
    if (portrait) {
      setLayoutStyle("saas");
    } else if (storedLayout === "saas" || storedLayout === "classic") {
      setLayoutStyle(storedLayout);
    }

    const portraitMq = window.matchMedia(MOBILE_PORTRAIT_MQ);
    const onPortraitChange = () => {
      const matches = portraitMq.matches;
      setIsMobilePortrait(matches);
      if (matches) setLayoutStyle("saas");
    };
    onPortraitChange();
    portraitMq.addEventListener("change", onPortraitChange);

    if (user?.id && isSyncEnabled) {
      const supabase = createClient();
      pullFromCloud(supabase, user.id);
    }

    const handleDBUpdate = (e: Event) => {
      loadLocalData();

      const customEvent = e as CustomEvent;
      // We read from localStorage inside the event handler to ensure we have the latest state
      const currentSyncEnabled = localStorage.getItem("sky_cloud_sync_enabled") !== "false";
      
      if (user?.id && customEvent.detail && currentSyncEnabled) {
        const { store, action, payload } = customEvent.detail;
        if (action && payload && !(window as any)._sky_is_syncing_from_cloud) {
          const supabase = createClient();
          pushToCloud(supabase, user.id, store, action, payload);
        }
      }
    };

    window.addEventListener("sky-db-update", handleDBUpdate);
    const interval = setInterval(loadLocalData, 2000);
    return () => {
      portraitMq.removeEventListener("change", onPortraitChange);
      window.removeEventListener("sky-db-update", handleDBUpdate);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const lockScroll = () => {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
      const useSaasLayout = isMobilePortrait || layoutStyle === "saas";
      document.body.style.overflow =
        useSaasLayout && isDesktop ? "hidden" : "auto";
    };
    lockScroll();
    window.addEventListener("resize", lockScroll);
    return () => {
      window.removeEventListener("resize", lockScroll);
      document.body.style.overflow = "auto";
    };
  }, [layoutStyle, isMobilePortrait]);

  useEffect(() => {
    if (session?.user?.email) {
      setCheckoutEmail(session.user.email);
    } else if (localUser?.username && localUser.username !== "guest") {
      setCheckoutEmail(localUser.username);
    }
  }, [session, localUser]);

  const handleProceedToCheckout = async () => {
    if (data.cart.length === 0) return;
    setIsCheckoutLoading(true);
    try {
      const response = await fetch("/api/cart/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: data.cart,
          email: checkoutEmail || "demo-checkout@sky.local",
        }),
      });

      const resData = await response.json();
      if (resData.success) {
        // Clear all cart items in IndexedDB
        for (const item of data.cart) {
          await skyDB.removeFromCart(item.id);
        }
        setCheckoutSuccessOrders(resData.orders);
        setIsCheckoutSuccessOpen(true);
      } else {
        alert(resData.error || "Checkout failed");
      }
    } catch (e) {
      console.error("Failed to checkout cart items", e);
      alert("An unexpected error occurred during checkout.");
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  const handleDirectBuyProduct = async (product: any) => {
    setIsCheckoutLoading(true);
    try {
      const response = await fetch("/api/cart/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{
            id: product.id,
            title: product.title,
            priceCents: product.priceCents,
            currency: product.currency || "usd",
            slug: product.slug,
            image: product.image || ""
          }],
          email: checkoutEmail || "demo-checkout@sky.local",
        }),
      });

      const resData = await response.json();
      if (resData.success) {
        // Also remove from cart if it was in the cart
        await skyDB.removeFromCart(product.id);
        setCheckoutSuccessOrders(resData.orders);
        setIsCheckoutSuccessOpen(true);
      } else {
        alert(resData.error || "Checkout failed");
      }
    } catch (e) {
      console.error("Direct buy failed:", e);
      alert("An unexpected error occurred during direct checkout.");
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  const handleToggleCartItem = async (item: any) => {
    const isAlreadyInCart = data.cart.some((cartItem: any) => cartItem.id === item.id || cartItem.slug === item.slug);
    if (isAlreadyInCart) {
      await skyDB.removeFromCart(item.id);
    } else {
      await skyDB.addToCart({
        id: item.id,
        title: item.title,
        priceCents: item.priceCents,
        currency: item.currency || "usd",
        slug: item.slug,
        image: item.image || "",
        timestamp: Date.now()
      });
    }
  };

  const handleLogout = async () => {
    if (user) {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } else if (session) {
      await signOut({ callbackUrl: "/login" });
    } else {
      localStorage.removeItem("sky_local_user");
      localStorage.removeItem("sky_guest_session");
      document.cookie = "sky_guest_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      router.push("/login");
    }
  };

  const getDisplayName = () => {
    if (profile?.full_name) return profile.full_name;
    if (user?.email) return user.email.split('@')[0];
    if (session?.user?.name) return session.user.name;
    if (localUser?.name) return localUser.name;
    return "Guest";
  };

  // --- Actions ---
  const handleDelete = async (store: "notes" | "todos", id: string) => {
    if (store === "notes") await skyDB.deleteNote(id);
    if (store === "todos") await skyDB.deleteTodo(id);
  };

  const handleToggleTodo = async (todo: ToDoItem) => {
    await skyDB.saveTodo({ ...todo, completed: !todo.completed });
  };

  const startEdit = (id: string, value: string) => {
    setEditingId(id);
    setEditValue(value);
  };

  const saveEdit = async (store: "notes" | "todos", item: any) => {
    if (store === "notes") {
      await skyDB.saveNote({ 
        ...item, 
        content: editValue, 
        title: editTitle.trim() || undefined, 
        coverImg: editCoverImg || undefined 
      });
    }
    if (store === "todos") await skyDB.saveTodo({ ...item, text: editValue });
    
    setEditingId(null);
  };

  const addNewTodo = () => {
    setNewTodoValue("");
    setIsTodoModalOpen(true);
  };

  const handleSaveTodo = async () => {
    if (newTodoValue.trim()) {
      await skyDB.saveTodo({
        id: `todo-${Date.now()}`,
        text: newTodoValue.trim(),
        completed: false,
        timestamp: Date.now()
      });
      setIsTodoModalOpen(false);
      setNewTodoValue("");
    }
  };

  const addNewNote = () => {
    setNewNoteValue("");
    setIsNoteModalOpen(true);
  };

  const handleSaveNote = async () => {
    if (newNoteValue.trim()) {
      await skyDB.saveNote({
        id: `note-${Date.now()}`,
        content: newNoteValue.trim(),
        title: newNoteTitle.trim() || undefined,
        coverImg: newNoteCoverImg || undefined,
        timestamp: Date.now()
      });
      setIsNoteModalOpen(false);
      setNewNoteValue("");
      setNewNoteTitle("");
      setNewNoteCoverImg("");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-[color:var(--shell-accent)] border-t-transparent animate-spin" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs animate-pulse">Syncing Local Data...</p>
        </div>
      </div>
    );
  }

  /** Mobile portrait always uses SaaS layout; classic is desktop-only. */
  const layout = isMobilePortrait ? "saas" : layoutStyle;

  const renderProfileCard = () => {
    const userAvatar = profile?.avatar_url || data.settings?.['guest-avatar'] || null;

    if (isMobilePortrait) {
      const statusLabel = session
        ? "Cloud"
        : localUser
          ? "Local"
          : "Guest";
      const statusClass = session
        ? "dashboard-m3-chip-info"
        : localUser
          ? "dashboard-m3-chip-success"
          : "dashboard-m3-chip-warning";

      return (
        <header className="dashboard-m3-app-bar">
          <div className="dashboard-m3-app-bar-main">
            <div className="dashboard-m3-avatar overflow-hidden" aria-hidden>
              {userAvatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={userAvatar} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-7 w-7 text-slate-300" strokeWidth={1.75} />
              )}
            </div>
            <div className="dashboard-m3-headline min-w-0 flex-1">
              <p className="dashboard-m3-overline">My workspace</p>
              <h1 className="dashboard-m3-title truncate">{getDisplayName()}</h1>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className="dashboard-m3-icon-btn"
              aria-label="Settings"
            >
              <SlidersHorizontal size={20} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="dashboard-m3-icon-btn"
              aria-label={session ? "Sign out" : localUser ? "Log out" : "Exit guest mode"}
            >
              <LogOut size={20} />
            </button>
          </div>
          <div className="dashboard-m3-app-bar-meta">
            <span className={cn("dashboard-m3-chip", statusClass)}>{statusLabel}</span>
            <span className="dashboard-m3-meta-text">
              {data.notes.length} notes · {data.todos.length} tasks
            </span>
          </div>
        </header>
      );
    }

    return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl transition-all duration-500 dashboard-profile-card",
        layout === "saas" 
          ? "flex flex-col items-center gap-4 p-4 sm:gap-6 sm:p-6 lg:p-8 text-center shadow-2xl max-lg:flex-row max-lg:items-center max-lg:text-left max-lg:gap-4" 
          : "flex flex-col md:flex-row items-center gap-6 p-5 sm:gap-8 sm:p-8"
      )}
    >
      <div className="relative shrink-0">
        <div className={cn(
          "rounded-full bg-slate-800 grid place-items-center border-4 border-[color:var(--shell-accent)] shadow-glow overflow-hidden",
          layout === "saas" ? "h-16 w-16 sm:h-24 sm:w-24 lg:h-32 lg:w-32" : "h-24 w-24 sm:h-32 sm:w-32"
        )}>
          {userAvatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={userAvatar} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <User className="text-slate-500 h-8 w-8 sm:h-12 sm:w-12 lg:h-16 lg:w-16" strokeWidth={1.5} />
          )}
        </div>
      </div>
      
      <div className={cn(
        "space-y-2 sm:space-y-3 min-w-0 flex-1",
        layout === "saas" ? "w-full text-center max-lg:text-left" : "flex-1 text-center md:text-left"
      )}>
        <h1 className={cn(
          "font-black text-white tracking-tight transition-all",
          layout === "saas" ? "text-xl sm:text-2xl leading-tight" : "text-2xl sm:text-4xl"
        )}>
          {getDisplayName()}{" "}
          <span className={cn("text-[color:var(--shell-accent)] transition-all", layout === "saas" ? "text-base sm:text-lg" : "")}>Dashboard</span>
        </h1>
        <p className={cn(
          "text-slate-400 font-medium text-pretty transition-all",
          layout === "saas" ? "text-[11px] sm:text-xs leading-relaxed max-lg:line-clamp-2" : "text-sm max-w-md"
        )}>
          {user ? (
            <>Welcome back! You are logged in via secure cloud authentication. {layout === 'classic' && "All your notes, todos, and favorites are synced to your browser."}</>
          ) : session ? (
            <>Welcome back! You are logged in via secure cloud authentication. {layout === 'classic' && "All administrative dashboard and profile features are available."}</>
          ) : localUser ? (
            <>Welcome back, {localUser.name}! You are using a local account. {layout === 'classic' && "All your workspace data is stored securely in your browser."}</>
          ) : (
            <>Welcome back! You are in local mode. {layout === 'classic' && "All your workspace data is stored securely in your browser."}</>
          )}
        </p>
        
        <div className={cn(
          "flex pt-2 sm:pt-4",
          layout === "saas"
            ? "flex-col gap-2 sm:gap-3 max-lg:flex-row max-lg:flex-wrap max-lg:justify-start"
            : "flex-wrap justify-center md:justify-start gap-3 sm:gap-4"
        )}>
          <div className={cn(
            "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest border",
            layout === "saas" ? "justify-center max-lg:justify-start max-lg:w-auto" : "",
            (user || session) 
              ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
              : localUser 
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : "bg-amber-500/10 text-amber-500 border-amber-500/20"
          )}>
            <div className={cn(
              "h-1.5 w-1.5 rounded-full animate-pulse",
              (user || session) ? "bg-blue-500" : localUser ? "bg-emerald-500" : "bg-amber-500"
            )} />
            {(user || session) ? "Cloud Connected" : localUser ? (layout === "saas" ? "Local Account" : "Local Account Active") : (layout === "saas" ? "Guest Mode" : "Guest Mode Active")}
          </div>
          
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all duration-300 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest shadow-soft hover:shadow-glow",
              layout === "saas" ? "justify-center max-lg:justify-start max-lg:w-auto" : ""
            )}
          >
            <LogOut size={12} />
            {(user || session) ? "Sign Out" : localUser ? "Log Out" : "Exit Guest Mode"}
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={cn(
              "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white transition-all duration-300 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest shadow-soft",
              layout === "saas" ? "justify-center max-lg:justify-start max-lg:w-auto" : "",
              activeTab === "settings" ? "bg-white/10 text-white" : ""
            )}
          >
            <SlidersHorizontal size={12} />
            Settings
          </button>

          {user && (
            <button
              onClick={handleToggleSync}
              className={cn(
                "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full border transition-all duration-300 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest shadow-soft",
                layout === "saas" ? "justify-center max-lg:justify-start max-lg:w-auto" : "",
                isSyncEnabled 
                  ? "bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20" 
                  : "bg-white/5 text-slate-500 border-white/10 hover:bg-white/10"
              )}
              title={isSyncEnabled ? "Cloud Sync is ON. Click to disable." : "Cloud Sync is OFF. Click to enable."}
            >
              <ArrowUpDown size={12} className={cn(isSyncEnabled ? "animate-pulse" : "")} />
              {isSyncEnabled ? "Syncing" : "Sync Off"}
            </button>
          )}

          <button
            onClick={toggleLayout}
            className={cn(
              "hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white transition-all duration-300 text-[10px] font-bold uppercase tracking-widest shadow-soft"
            )}
          >
            {layout === "saas" ? "Switch to Classic View" : "Switch to SaaS View"}
          </button>
        </div>
      </div>
    </motion.div>
    );
  };

  return (
    <div className={cn(
      "user-dashboard w-full transition-all duration-500",
      isMobilePortrait && "dashboard-material",
      layout === "saas" 
        ? "flex flex-col lg:flex-row lg:h-[calc(100dvh-4.5rem)] lg:overflow-hidden max-lg:min-h-0 max-lg:pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]" 
        : "space-y-8 sm:space-y-12 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 max-lg:pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]"
    )}>
      {/* Sidebar Profile OR Top Header */}
      <div className={cn(
        "shrink-0",
        layout === "saas" 
          ? "w-full lg:w-[320px] xl:w-[360px] lg:border-r lg:border-white/10 lg:bg-white/[0.02] lg:h-full lg:overflow-y-auto custom-scrollbar max-lg:border-b max-lg:border-white/10" 
          : "w-full"
      )}>
        <div className={cn(
          layout === "saas" 
            ? "p-0 sm:p-4 lg:p-8 flex flex-col gap-0 sm:gap-4 lg:gap-6" 
            : ""
        )}>
          {renderProfileCard()}
        </div>
      </div>

      {/* Main Content Area */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0",
        layout === "saas" 
          ? "lg:h-full lg:relative lg:overflow-hidden max-lg:min-h-0" 
          : "space-y-6 sm:space-y-8"
      )}>
        <div className={cn(
          "flex-1 flex flex-col min-h-0",
          layout === "saas" ? "space-y-0 w-full lg:h-full" : "space-y-6 sm:space-y-8"
        )}>
        <AnimatePresence mode="wait">
          {selectedNote ? (
          <motion.div 
              key="reader-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className={cn("p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2.5rem] border backdrop-blur-2xl space-y-4 sm:space-y-6 relative overflow-hidden transition-all duration-300 mx-3 sm:mx-4 lg:mx-0 mt-3 sm:mt-4 lg:mt-0", currentTheme.panel)}
            >
              {/* Dynamic Theme Styles Injection */}
              <style jsx global>{`
                .markdown-parchment-body p, 
                .markdown-parchment-body li {
                  line-height: 2.2rem;
                  font-size: 1.05rem;
                  font-family: Georgia, Cambria, "Times New Roman", Times, serif;
                  color: #4a4742 !important;
                }
                .markdown-parchment-body h1, 
                .markdown-parchment-body h2, 
                .markdown-parchment-body h3 {
                  font-family: Georgia, Cambria, "Times New Roman", Times, serif;
                  color: #2c2a27 !important;
                  font-weight: 800;
                  margin-top: 1.5em;
                  margin-bottom: 0.5em;
                }
                .markdown-parchment-body code {
                  background: rgba(190, 180, 160, 0.2) !important;
                  color: #78350f !important;
                  border: 1px solid rgba(190, 180, 160, 0.3) !important;
                  padding: 2px 6px !important;
                  border-radius: 6px !important;
                  font-family: monospace !important;
                }
                .markdown-cyber-body p, 
                .markdown-cyber-body li {
                  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
                  font-size: 0.875rem !important;
                  color: #a5f3fc !important;
                  line-height: 1.75rem !important;
                }
                .markdown-cyber-body h1,
                .markdown-cyber-body h2,
                .markdown-cyber-body h3 {
                  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
                  color: #22d3ee !important;
                  font-weight: 900;
                  text-shadow: 0 0 8px rgba(6, 182, 212, 0.3);
                  margin-top: 1.5em;
                  margin-bottom: 0.5em;
                }
                .markdown-cyber-body code {
                  background: rgba(6, 182, 212, 0.1) !important;
                  color: #22d3ee !important;
                  border: 1px solid rgba(6, 182, 212, 0.2) !important;
                  padding: 2px 6px !important;
                  border-radius: 6px !important;
                }
              `}</style>

              {/* Dynamic Grid Background Overlay */}
              <div className={cn("absolute inset-0 pointer-events-none opacity-40 transition-all duration-500", currentTheme.grid)} />

              <div className="relative z-10 space-y-6">
                {/* Immersive Cover Image Banner */}
                {(editingId === selectedNote.id ? editCoverImg : selectedNote.coverImg) && (
                  <div 
                    style={getCoverStyle(editingId === selectedNote.id ? editCoverImg : selectedNote.coverImg)} 
                    className="h-36 sm:h-48 md:h-72 w-full rounded-2xl sm:rounded-[2.5rem] border border-white/10 shadow-inner relative overflow-hidden transition-all duration-300"
                  />
                )}

                {/* Title display/editor */}
                <div className="space-y-2 pt-2">
                  {editingId === selectedNote.id ? (
                    <div className="space-y-1.5">
                      <label className={cn("text-[10px] font-black uppercase tracking-widest", currentTheme.label)}>Document Title</label>
                      <input 
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Untitled Note..."
                        className={cn("w-full bg-black/40 border rounded-2xl px-6 py-4 text-2xl font-black focus:outline-none transition-all duration-300", 
                          readerTheme === 'parchment' ? "border-[#c8bfae] text-[#2c2a27] bg-[#FAF8F5]/80 focus:border-amber-700 font-serif" : "border-white/20 text-white focus:border-[color:var(--shell-accent)] font-mono"
                        )}
                      />
                    </div>
                  ) : (
                    <h1 className={cn("text-2xl sm:text-3xl md:text-5xl tracking-tight leading-tight sm:leading-none pt-2 transition-all duration-300", currentTheme.title)}>
                      {selectedNote.title || getNoteTitle(selectedNote.content)}
                    </h1>
                  )}
                </div>

                {/* Header / Top Action Bar */}
                <div className={cn("flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b", 
                  readerTheme === 'parchment' ? "border-[#dcd6cd]" : "border-white/10"
                )}>
                  <div className="dashboard-reader-toolbar flex flex-wrap items-center gap-2 sm:gap-3">
                    <button 
                      onClick={() => {
                        setSelectedNote(null);
                        setEditingId(null);
                      }}
                      className={cn("flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 w-fit border shrink-0", 
                        currentTheme.btnSecondary
                      )}
                    >
                      <span className="sm:hidden">← Back</span>
                      <span className="hidden sm:inline">← Back to Dashboard</span>
                    </button>

                    {/* Sleek Theme Selector Segment */}
                    <div className={cn("flex items-center gap-1 p-1 rounded-xl border transition-all duration-300", 
                      readerTheme === 'parchment' ? "bg-[#f5f1ea] border-[#c8bfae]" : "bg-white/5 border-white/10"
                    )}>
                      <button 
                        onClick={() => setReaderTheme('obsidian')}
                        className={cn("px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all", 
                          readerTheme === 'obsidian' 
                            ? "bg-slate-800 text-white border border-white/10 shadow-sm font-black" 
                            : "text-slate-400 hover:text-white"
                        )}
                      >
                        Obsidian
                      </button>
                      <button 
                        onClick={() => setReaderTheme('parchment')}
                        className={cn("px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all", 
                          readerTheme === 'parchment' 
                            ? "bg-[#ebdcc7] text-[#4a4742] border border-[#c8bfae] shadow-sm font-black" 
                            : "text-slate-500 hover:text-slate-800"
                        )}
                      >
                        Parchment
                      </button>
                      <button 
                        onClick={() => setReaderTheme('cyber')}
                        className={cn("px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all", 
                          readerTheme === 'cyber' 
                            ? "bg-cyan-950 text-cyan-400 border border-cyan-500/20 shadow-sm font-black" 
                            : "text-slate-400 hover:text-cyan-300"
                        )}
                      >
                        Cyber Grid
                      </button>
                    </div>
                  </div>
                  
                  <div className="dashboard-reader-actions flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const rawNote = editingId === selectedNote.id ? editValue : selectedNote.content;
                        const rawTitle = editingId === selectedNote.id ? editTitle : selectedNote.title;
                        const dateStr = new Date(selectedNote.timestamp).toISOString().split('T')[0];
                        const mdContent = `---
title: ${rawTitle || getNoteTitle(rawNote)}
date: ${new Date(selectedNote.timestamp).toLocaleString()}
type: quick-note
---

${rawNote}
`;
                        const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8;" });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");
                        link.href = url;
                        link.setAttribute("download", `${(rawTitle || "note").toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className={cn("flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95", 
                        readerTheme === 'parchment' ? "bg-[#ebdcc7] text-[#4a4742] hover:bg-[#dcd0bf]" : "bg-slate-800 hover:bg-slate-700 text-slate-200"
                      )}
                    >
                      Export MD
                    </button>
                    
                    {editingId === selectedNote.id ? (
                      <>
                        <button 
                          onClick={async () => {
                            const updated = { 
                              ...selectedNote, 
                              content: editValue, 
                              title: editTitle.trim() || undefined, 
                              coverImg: editCoverImg || undefined 
                            };
                            await skyDB.saveNote(updated);
                            setSelectedNote(updated);
                            setEditingId(null);
                          }}
                          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-glow"
                        >
                          Save Changes
                        </button>
                        <button 
                          onClick={() => setEditingId(null)}
                          className={cn("flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:scale-105 border", 
                            currentTheme.btnSecondary
                          )}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => {
                          setEditingId(selectedNote.id);
                          setEditValue(selectedNote.content);
                          setEditTitle(selectedNote.title || "");
                          setEditCoverImg(selectedNote.coverImg || "");
                        }}
                        className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[color:var(--shell-accent)] hover:bg-[color:var(--shell-accent)]/80 text-white text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-glow"
                      >
                        Edit Note
                      </button>
                    )}
                
                <button 
                  onClick={async () => {
                    await handleDelete("notes", selectedNote.id);
                    setSelectedNote(null);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95"
                >
                  Delete
                </button>
              </div>
            </div>             {/* Split Reading Pane */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-4">
              
              {/* Left Outline Column (TOC) */}
              <div className="lg:col-span-1 space-y-6">
                <div className={cn("p-6 rounded-3xl border space-y-4 transition-all duration-300", currentTheme.tocBox)}>
                  <h4 className={cn("text-[10px] font-black uppercase tracking-widest transition-all duration-300", currentTheme.label)}>Document Outline</h4>
                  {extractHeaders(editingId === selectedNote.id ? editValue : selectedNote.content).length > 0 ? (
                    <nav className="space-y-1.5 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {extractHeaders(editingId === selectedNote.id ? editValue : selectedNote.content).map(header => (
                        <a
                          key={header.id}
                          href={`#${header.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(header.id)?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={cn(
                            "block text-xs py-1 leading-snug transition-all duration-300 rounded-lg px-2 border-l-2",
                            header.level === 1 ? "font-bold pl-2 border-l-cyan-500/40" : "",
                            header.level === 2 ? "pl-4 text-[11px] border-l-transparent" : "",
                            header.level === 3 ? "pl-6 text-[10px] border-l-transparent opacity-80" : "",
                            currentTheme.tocLink
                          )}
                        >
                          {header.text}
                        </a>
                      ))}
                    </nav>
                  ) : (
                    <p className="text-xs text-slate-500 italic font-medium leading-relaxed">No headers found. Use #, ##, or ### to construct clickable Table of Contents!</p>
                  )}
                </div>
                
                {/* Note Details Metadata */}
                <div className={cn("p-6 rounded-3xl border space-y-3.5 text-[10px] font-bold uppercase tracking-widest transition-all duration-300", 
                  currentTheme.tocBox, currentTheme.label
                )}>
                  <div className="flex justify-between items-center">
                    <span>Created</span>
                    <span className={readerTheme === 'parchment' ? "text-[#2c2a27]" : "text-white"}>{new Date(selectedNote.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Words</span>
                    <span className={readerTheme === 'parchment' ? "text-[#2c2a27]" : "text-white"}>{(editingId === selectedNote.id ? editValue : selectedNote.content).split(/\s+/).filter(Boolean).length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Reading Time</span>
                    <span className={readerTheme === 'parchment' ? "text-[#2c2a27]" : "text-white"}>{Math.max(1, Math.ceil((editingId === selectedNote.id ? editValue : selectedNote.content).split(/\s+/).filter(Boolean).length / 200))} min</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Content / Editor Pane */}
              <div className="lg:col-span-3 space-y-6">
                {editingId === selectedNote.id ? (
                  <div className="space-y-4">
                    {/* Cover swapping strip */}
                    <div className={cn("p-6 rounded-3xl border space-y-3 transition-all duration-300", currentTheme.tocBox)}>
                      <label className={cn("text-[10px] font-black uppercase tracking-widest block", currentTheme.label)}>Change Cover Image</label>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {CURATED_COVERS.map(cover => (
                          <button
                            key={cover.id}
                            type="button"
                            onClick={() => setEditCoverImg(cover.url)}
                            className={cn(
                              "h-10 rounded-xl overflow-hidden border relative transition-all hover:scale-105 active:scale-95",
                              editCoverImg === cover.url ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white/10"
                            )}
                            style={getCoverStyle(cover.url)}
                            title={cover.name}
                          />
                        ))}
                      </div>
                      {editCoverImg && (
                        <button
                          onClick={() => setEditCoverImg("")}
                          className="mt-2 text-[10px] text-red-400 font-bold uppercase tracking-wider hover:underline"
                        >
                          Remove Cover Image
                        </button>
                      )}
                    </div>

                    <textarea 
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className={cn("w-full min-h-[480px] rounded-3xl p-6 text-sm focus:outline-none transition-all duration-300 resize-y leading-relaxed border", 
                        currentTheme.textarea
                      )}
                      placeholder="Write your note with Markdown..."
                    />
                    <p className={cn("text-[10px] font-bold uppercase tracking-wider pl-1", currentTheme.label)}>
                      💡 Protip: Use # for main titles, ## for sections, and - for bullet points.
                    </p>
                  </div>
                ) : (
                  <div className={cn("p-8 md:p-12 rounded-[2.5rem] min-h-[480px] shadow-inner select-text transition-all duration-300 border relative overflow-hidden", 
                    readerTheme === 'parchment' ? "bg-[#faf8f5] border-[#dcd6cd]" : "bg-white/[0.02] border-white/5"
                  )}>
                    {/* Notebook Paper Red Margin Line for Parchment */}
                    {readerTheme === 'parchment' && (
                      <div className="absolute top-0 bottom-0 left-[2.5rem] w-[1px] bg-red-400/30 pointer-events-none" />
                    )}
                    
                    <div 
                      dangerouslySetInnerHTML={{ __html: parseMarkdownWithIds(selectedNote.content) }} 
                      className={cn("prose max-w-none text-sm leading-relaxed whitespace-pre-wrap select-text markdown-body transition-colors duration-300", 
                        currentTheme.body, 
                        readerTheme === 'parchment' ? "pl-4" : ""
                      )}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
          <div className={cn("flex-1 flex flex-col", layout === "saas" ? "h-full" : "space-y-8")}>
            {/* Tabs Header Wrapper */}
            <div className={cn(
              "dashboard-tabs z-30 transition-all shrink-0 sticky top-0",
              layout === "saas" 
                ? "py-0 sm:py-2 bg-transparent sm:bg-white/[0.02] sm:backdrop-blur-3xl px-0 sm:px-2 mx-0 sm:mx-4 lg:mx-10 xl:mx-12 mt-0 sm:mt-4 lg:mt-10 xl:mt-12 w-full sm:w-fit self-start lg:rounded-2xl" 
                : "mb-6 sm:mb-8 rounded-2xl bg-white/5 backdrop-blur-2xl py-2 px-2 sm:py-3 sm:px-3 w-full sm:w-fit self-start md:self-auto"
            )}>
              <div className={cn(
                "dashboard-tabs-track flex items-stretch gap-0 sm:gap-1 md:gap-2 p-0 sm:p-1 transition-all relative overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              )}>
                {dashboardTabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "dashboard-tab-btn flex items-center justify-center gap-1.5 px-3 py-3 sm:px-3 sm:py-2 md:px-5 md:py-2.5 text-xs sm:text-[10px] md:text-xs font-medium sm:font-black sm:uppercase sm:tracking-wider transition-all duration-200 relative group shrink-0 snap-start min-h-[3rem] sm:min-h-0 sm:rounded-lg md:rounded-xl",
                        isMobilePortrait
                          ? activeTab === tab.id
                            ? "dashboard-m3-tab-active text-[color:var(--shell-accent)]"
                            : "dashboard-m3-tab text-slate-400"
                          : activeTab === tab.id 
                            ? "bg-white text-black shadow-glow" 
                            : "text-slate-400 hover:text-white hover:bg-white/[0.04] account-tab-inactive"
                      )}
                    >
                      {IconComponent && <IconComponent size={14} className={cn(
                        tab.id === 'saved-products' && activeTab !== tab.id ? "text-rose-500" : tab.id === 'saved-articles' && activeTab !== tab.id ? "text-amber-500" : ""
                      )} />}
                      <span className="truncate md:hidden">{tab.shortLabel}</span>
                      <span className="truncate hidden md:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={cn(
              "dashboard-m3-content flex-1 flex flex-col min-h-0",
              layout === "saas" && "overflow-y-auto custom-scrollbar px-4 py-4 sm:px-6 sm:py-6 lg:p-10 xl:p-12 max-w-7xl w-full space-y-5 sm:space-y-8",
              layout === "saas" && "lg:pb-12"
            )}>
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div 
                  key="overview"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6 flex-1 flex flex-col"
                >
                  {/* Quick Actions — desktop; mobile uses FAB */}
                  <div className={cn("space-y-3", isMobilePortrait && "hidden")}>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Quick Creation</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      <button onClick={addNewNote} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all group">
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform"><Plus size={16} /></div>
                        <span className="text-[10px] font-bold text-slate-300">New Note</span>
                      </button>
                      <button onClick={addNewTodo} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all group">
                        <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform"><Check size={16} /></div>
                        <span className="text-[10px] font-bold text-slate-300">New Task</span>
                      </button>
                    </div>
                  </div>

                  {/* Main Content Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    
                    {/* Recent Notes */}
                    <div className="lg:col-span-2 space-y-3">
                      <div className="flex items-center justify-between px-2">
                        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                          <StickyNote size={20} className="text-emerald-400" /> Recent Notes
                        </h2>
                        <button onClick={() => setActiveTab("notes")} className="text-[10px] font-bold uppercase tracking-widest text-[color:var(--shell-accent)] hover:underline">View All</button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {data.notes.slice(0, 2).map((note: QuickNote) => (
                          <div key={note.id} className={cn("group rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all overflow-hidden flex flex-col justify-between", isMobilePortrait && "dashboard-m3-card")}>
                            {note.coverImg && (
                              <div style={getCoverStyle(note.coverImg)} className="h-12 w-full border-b border-white/5" />
                            )}
                            <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                              <div className="space-y-1.5">
                                <h4 className="text-sm font-black text-white group-hover:text-[color:var(--shell-accent)] transition-colors leading-tight">
                                  {note.title || getNoteTitle(note.content)}
                                </h4>
                                <p className="text-slate-400 text-xs line-clamp-1">
                                  {getNotePreview(note.content)}
                                </p>
                                <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase tracking-widest pt-1">
                                  <Clock size={10} /> {new Date(note.timestamp).toLocaleString()}
                                </div>
                              </div>
                              <div className="flex items-center justify-between border-t border-white/5 pt-2.5">
                                <button 
                                  onClick={() => setSelectedNote(note)}
                                  className="px-3.5 py-1.5 rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest"
                                >
                                  Read
                                </button>
                                <button onClick={() => handleDelete("notes", note.id)} className="p-2 rounded-lg bg-white/5 text-slate-600 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {data.notes.length === 0 && <div className="p-12 rounded-3xl border border-dashed border-white/10 text-center text-slate-500 italic text-sm">No notes yet. Click "New Note" to start.</div>}
                      </div>
                    </div>

                    {/* Todo Mini List */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between px-2">
                        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                          <CheckCircle2 size={20} className="text-blue-400" /> Focus List
                        </h2>
                      </div>
                      <div className={cn("space-y-2 p-4 rounded-3xl bg-white/5 border border-white/10", isMobilePortrait && "dashboard-m3-card rounded-2xl")}>
                        {data.todos.map((todo: ToDoItem) => (
                          <div key={todo.id} className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.03] hover:bg-white/5 transition-colors group">
                            <button onClick={() => handleToggleTodo(todo)} className={cn("shrink-0 transition-colors", todo.completed ? "text-emerald-500" : "text-slate-600 hover:text-slate-400")}>
                              {todo.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                            </button>
                            <span className={cn("flex-1 text-xs font-medium transition-all", todo.completed ? "text-slate-600 line-through" : "text-slate-200")}>{todo.text}</span>
                            <button onClick={() => handleDelete("todos", todo.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-600 hover:text-red-400 transition-all"><X size={12} /></button>
                          </div>
                        ))}
                        <button onClick={addNewTodo} className="w-full py-2.5 mt-2 rounded-xl border border-dashed border-white/10 text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:border-white/20 transition-all">
                          + Add Task
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Stats */}
                  <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 opacity-60 hover:opacity-100 transition-opacity pt-2", isMobilePortrait && "dashboard-m3-stats")}>
                     <div className={cn("p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between", isMobilePortrait && "dashboard-m3-card")}>
                       <div className="space-y-0.5">
                         <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Marketplace</p>
                         <h4 className="text-lg font-bold text-white">{data.cart.length} Items in Cart</h4>
                       </div>
                       <ShoppingCart size={20} className="text-[color:var(--shell-accent)]" />
                     </div>
                     <div className={cn("p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between", isMobilePortrait && "dashboard-m3-card")}>
                       <div className="space-y-0.5">
                         <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Favorites</p>
                         <h4 className="text-lg font-bold text-white">{data.favorites.length} Liked Items</h4>
                       </div>
                       <Heart size={20} className="text-rose-500" />
                     </div>
                     <div className={cn("p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between", isMobilePortrait && "dashboard-m3-card")}>
                       <div className="space-y-0.5">
                         <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Reading List</p>
                         <h4 className="text-lg font-bold text-white">{data.savedPosts.length} Saved Posts</h4>
                       </div>
                       <Bookmark size={20} className="text-amber-500" />
                     </div>
                  </div>

                  {/* Compact Overview Footer */}
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 mt-auto border-t border-white/5 text-[9px] uppercase tracking-widest font-black text-slate-600">
                    <span>© {new Date().getFullYear()} Sky Portfolio. All rights reserved.</span>
                    <div className="flex items-center gap-6">
                      <Link href="/" className="hover:text-white transition-colors">Home</Link>
                      <Link href="/projects" className="hover:text-white transition-colors">Projects</Link>
                      <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Notes Full View */}
              {activeTab === "notes" && (
                <motion.div key="notes" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
                   <div className="flex flex-col gap-3 sm:gap-4 relative z-10">
                     <div className="flex items-center justify-between gap-3">
                       <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2 min-w-0">
                         <StickyNote size={18} className="text-emerald-400 shrink-0" />
                         <span className="truncate">All Notes</span>
                       </h2>
                       <button 
                         onClick={() => setIsNotesSidebarOpen(!isNotesSidebarOpen)}
                         className={cn(
                           "lg:hidden p-2.5 rounded-xl transition-all border shrink-0",
                           isNotesSidebarOpen ? "bg-white/10 border-white/20 text-white" : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-300"
                         )}
                         aria-label="Notes display options"
                       >
                         <SlidersHorizontal size={16} />
                       </button>
                     </div>
                     <div className="flex items-center gap-2 sm:gap-3">
                       <div className="relative flex-1 min-w-0">
                         <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                         <input 
                           type="text" 
                           placeholder="Search notes..." 
                           value={notesSearch}
                           onChange={(e) => setNotesSearch(e.target.value)}
                           className={cn("w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all", isMobilePortrait && "dashboard-m3-search")}
                         />
                       </div>
                       <button 
                         onClick={() => setIsNotesSidebarOpen(!isNotesSidebarOpen)}
                         className={cn(
                           "hidden lg:flex p-2.5 rounded-xl transition-all border shrink-0",
                           isNotesSidebarOpen ? "bg-white/10 border-white/20 text-white" : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-300"
                         )}
                         aria-label="Notes display options"
                       >
                         <MoreVertical size={16} />
                       </button>
                     </div>
                     {/* Mobile quick controls */}
                     <div className="flex lg:hidden items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                       <div className="flex items-center gap-1 p-1 rounded-xl border border-white/10 bg-white/5 shrink-0">
                         <button
                           onClick={() => setNotesView("grid")}
                           className={cn("p-2 rounded-lg transition-all", notesView === "grid" ? "bg-white/15 text-white" : "text-slate-500")}
                           aria-label="Grid view"
                         >
                           <LayoutGrid size={16} />
                         </button>
                         <button
                           onClick={() => setNotesView("list")}
                           className={cn("p-2 rounded-lg transition-all", notesView === "list" ? "bg-white/15 text-white" : "text-slate-500")}
                           aria-label="List view"
                         >
                           <List size={16} />
                         </button>
                       </div>
                       {(["newest", "oldest", "a-z"] as const).map((sort) => (
                         <button
                           key={sort}
                           onClick={() => setNotesSort(sort)}
                           className={cn(
                             "shrink-0 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border transition-all",
                             notesSort === sort
                               ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                               : "bg-white/5 border-white/10 text-slate-500"
                           )}
                         >
                           {sort === "newest" ? "Newest" : sort === "oldest" ? "Oldest" : "A–Z"}
                         </button>
                       ))}
                     </div>
                   </div>
                   
                   <div className={notesView === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
                     <button onClick={addNewNote} className={cn("p-5 sm:p-6 rounded-2xl sm:rounded-3xl border-2 border-dashed border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all group grid place-items-center", notesView === "grid" ? "min-h-[160px] sm:min-h-[220px]" : "min-h-[88px] sm:min-h-[100px]")}>
                        <div className={cn("flex items-center text-slate-500 group-hover:text-white transition-colors", notesView === "grid" ? "flex-col gap-3" : "flex-row gap-4")}>
                           <Plus size={notesView === "grid" ? 32 : 24} />
                           <span className="text-[10px] font-black uppercase tracking-widest">Add New Note</span>
                        </div>
                     </button>
                     {filteredAndSortedNotes.map((note: QuickNote) => (
                        <div 
                          key={note.id} 
                          onClick={() => setSelectedNote(note)}
                          className={cn("rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 sm:hover:scale-[1.02] active:scale-[0.98] transition-all overflow-hidden flex cursor-pointer group", notesView === "grid" ? "flex-col justify-between min-h-[160px] sm:min-h-[220px]" : "flex-row items-center min-h-[88px] sm:h-[100px]")}
                        >
                           {note.coverImg && (
                             <div style={getCoverStyle(note.coverImg)} className={cn("border-white/5", notesView === "grid" ? "h-24 w-full border-b" : "h-full w-24 border-r shrink-0")} />
                           )}
                           <div className={cn("p-6 flex-1 w-full flex justify-between", notesView === "grid" ? "flex-col space-y-3" : "flex-row items-center gap-6")}>
                             {/* Content Wrapper */}
                             <div className={cn(notesView === "grid" ? "space-y-3" : "flex-1 flex flex-col justify-center")}>
                               <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2 text-emerald-400">
                                   <StickyNote size={18} />
                                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Document</span>
                                 </div>
                                 {notesView === "grid" && (
                                   <button 
                                     onClick={(e) => {
                                       e.stopPropagation();
                                       handleDelete("notes", note.id);
                                     }} 
                                     className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                   >
                                     <Trash2 size={12} />
                                   </button>
                                 )}
                               </div>
                               <h4 className="text-base font-black text-white group-hover:text-[color:var(--shell-accent)] transition-colors leading-tight">
                                 {note.title || getNoteTitle(note.content)}
                               </h4>
                               {notesView === "grid" && (
                                 <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                                   {getNotePreview(note.content)}
                                 </p>
                               )}
                             </div>
                             {/* Bottom/Right Action Wrapper */}
                             <div className={cn(notesView === "grid" ? "pt-3 border-t border-white/5 mt-auto" : "shrink-0 flex items-center gap-6")}>
                               <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest flex items-center justify-between w-full">
                                  <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                                  {notesView === "grid" && <span className="text-[9px] font-black uppercase tracking-wider text-[color:var(--shell-accent)] group-hover:translate-x-1 transition-transform">Read Note →</span>}
                               </div>
                               {notesView === "list" && (
                                 <button 
                                   onClick={(e) => {
                                     e.stopPropagation();
                                     handleDelete("notes", note.id);
                                   }} 
                                   className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                                 >
                                   <Trash2 size={16} />
                                 </button>
                               )}
                             </div>
                           </div>
                        </div>
                     ))}
                   </div>
                </motion.div>
              )}

              {/* Todos Full View */}
              {activeTab === "todos" && (
                <motion.div
                  key="todos"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 sm:px-2">
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 sm:gap-3">
                      <CheckCircle2 size={22} className="text-blue-400 shrink-0" /> Focus List & Tasks
                    </h2>
                    <button
                      onClick={addNewTodo}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white text-black hover:bg-[color:var(--shell-accent)] hover:text-white transition-all text-xs font-black uppercase tracking-widest shadow-soft"
                    >
                      + Add Task
                    </button>
                  </div>

                  <div className="space-y-3 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2.5rem] bg-white/5 border border-white/10 max-w-2xl">
                    {data.todos.map((todo: ToDoItem) => (
                      <div key={todo.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] hover:bg-white/5 transition-colors group">
                        <button onClick={() => handleToggleTodo(todo)} className={cn("shrink-0 transition-colors", todo.completed ? "text-emerald-500" : "text-slate-600 hover:text-slate-400")}>
                          {todo.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                        </button>
                        {editingId === todo.id ? (
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={() => saveEdit("todos", todo)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit("todos", todo);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[color:var(--shell-accent)]"
                            autoFocus
                          />
                        ) : (
                          <span 
                            onClick={() => startEdit(todo.id, todo.text)}
                            className={cn("flex-1 text-sm font-medium transition-all cursor-pointer hover:text-white", todo.completed ? "text-slate-600 line-through" : "text-slate-200")}
                          >
                            {todo.text}
                          </span>
                        )}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => startEdit(todo.id, todo.text)}
                            className="p-1.5 rounded-lg bg-white/5 text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button 
                            onClick={() => handleDelete("todos", todo.id)}
                            className="p-1.5 rounded-lg bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {data.todos.length === 0 && (
                      <div className="p-12 rounded-3xl border border-dashed border-white/10 text-center text-slate-500 italic text-sm">
                        No tasks yet. Click "Add Task" to start focusing.
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Cart Tab */}
              {activeTab === "cart" && (
                <motion.div
                  key="cart"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 sm:px-2">
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 sm:gap-3">
                      <ShoppingCart size={22} className="text-[color:var(--shell-accent)] shrink-0" /> Your Shopping Cart
                    </h2>
                    <span className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-widest">{data.cart.length} assets selected</span>
                  </div>

                  {data.cart.length === 0 ? (
                    <div className="p-16 rounded-[2rem] border border-dashed border-white/10 text-center space-y-4 bg-white/[0.01]">
                      <div className="mx-auto h-12 w-12 rounded-2xl bg-white/[0.03] border border-white/10 grid place-items-center text-slate-500">
                        <ShoppingCart size={20} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-300 font-bold text-base">Your cart is empty</p>
                        <p className="text-slate-500 text-xs max-w-sm mx-auto">Explore our creator assets store to discover game templates, modular UI kits, custom shaders, and interactive tools.</p>
                      </div>
                      <button
                        onClick={() => router.push("/store")}
                        className="mt-2 px-5 py-2.5 rounded-full bg-white text-black hover:bg-[color:var(--shell-accent)] hover:text-white transition-all text-xs font-black uppercase tracking-widest shadow-soft hover:shadow-glow"
                      >
                        Go to Store
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Cart Items List */}
                      <div className="lg:col-span-2 space-y-4">
                        {data.cart.map((item: any) => (
                          <div
                            key={item.id}
                            className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all group relative overflow-hidden"
                          >
                            {/* Product Image */}
                            <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl bg-slate-800 border border-white/10 overflow-hidden relative">
                              {item.image ? (
                                <img src={item.image} alt={item.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                              ) : (
                                <div className="h-full w-full grid place-items-center text-slate-500"><ShoppingCart size={20} /></div>
                              )}
                            </div>

                            {/* Title & Slug */}
                            <div className="flex-1 min-w-0 space-y-1">
                              <h4
                                onClick={() => router.push(`/store/product/${item.slug}`)}
                                className="font-black text-white hover:text-[color:var(--shell-accent)] transition-colors cursor-pointer truncate text-sm md:text-base leading-none"
                              >
                                {item.title}
                              </h4>
                              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Slug: {item.slug}</p>
                            </div>

                            {/* Price & Remove */}
                            <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t border-white/5 sm:border-0">
                              <span className="font-mono font-bold text-white text-sm md:text-base">
                                {money(item.priceCents, item.currency)}
                              </span>
                              <button
                                onClick={async () => {
                                  await skyDB.removeFromCart(item.id);
                                }}
                                className="p-2.5 rounded-xl bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Remove from Cart"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Order Summary Sidebar */}
                      <div className="space-y-4 lg:sticky lg:top-4 lg:self-start">
                        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] bg-white/5 border border-white/10 space-y-5 sm:space-y-6">
                          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Order Summary</h3>

                          <div className="space-y-3.5 border-b border-white/5 pb-4">
                            <div className="flex justify-between items-center text-xs font-medium text-slate-400">
                              <span>Items Total ({data.cart.length})</span>
                              <span className="font-mono text-white">{money(data.cart.reduce((acc: number, item: any) => acc + item.priceCents, 0))}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs font-medium text-slate-400">
                              <span>Estimated Taxes & Fees</span>
                              <span className="font-mono text-white">{money(0)}</span>
                            </div>
                          </div>

                          {/* Total */}
                          <div className="flex justify-between items-center text-sm font-black text-white">
                            <span>Total Price</span>
                            <span className="font-mono text-lg text-[color:var(--shell-accent)]">
                              {money(data.cart.reduce((acc: number, item: any) => acc + item.priceCents, 0))}
                            </span>
                          </div>

                          {/* Email input for receipt */}
                          <div className="space-y-2 pt-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                              Billing / Receipt Email
                            </label>
                            <input
                              type="email"
                              value={checkoutEmail}
                              onChange={(e) => setCheckoutEmail(e.target.value)}
                              placeholder="you@example.com"
                              className="w-full bg-black/40 border border-white/10 focus:border-[color:var(--shell-accent)] rounded-2xl px-4 py-3 text-xs text-white focus:outline-none placeholder-slate-500 transition-colors font-semibold"
                            />
                          </div>

                          {/* Checkout Button */}
                          <button
                            onClick={handleProceedToCheckout}
                            disabled={isCheckoutLoading}
                            className="w-full py-4 rounded-2xl bg-[color:var(--shell-accent)] text-white hover:bg-[color:var(--shell-accent)]/80 text-xs font-black uppercase tracking-widest transition-all duration-300 shadow-glow flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
                          >
                            {isCheckoutLoading ? (
                              <>
                                <Loader2 size={16} className="animate-spin" />
                                <span>Processing...</span>
                              </>
                            ) : (
                              <>
                                <Check size={16} />
                                <span>Proceed to Checkout</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Saved Products Tab */}
              {activeTab === "saved-products" && (
                <motion.div
                  key="saved-products"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                      <Heart size={24} className="text-rose-500" /> Liked Products
                    </h2>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{data.favorites.length} products saved</span>
                  </div>

                  {data.favorites.length === 0 ? (
                    <div className="p-16 rounded-[2rem] border border-dashed border-white/10 text-center space-y-4 bg-white/[0.01]">
                      <div className="mx-auto h-12 w-12 rounded-2xl bg-white/[0.03] border border-white/10 grid place-items-center text-slate-500">
                        <Heart size={20} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-300 font-bold text-base">No saved products yet</p>
                        <p className="text-slate-500 text-xs max-w-sm mx-auto">Click the heart icon on any asset in the store to save it to your wishlist here.</p>
                      </div>
                      <button
                        onClick={() => router.push("/store")}
                        className="mt-2 px-5 py-2.5 rounded-full bg-white text-black hover:bg-rose-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest shadow-soft"
                      >
                        Browse Assets
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {data.favorites.map((item: any) => (
                        <div
                          key={item.id}
                          className="group rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all overflow-hidden flex flex-col justify-between"
                        >
                          {item.image ? (
                            <div
                              style={{ backgroundImage: `url(${item.image})`, backgroundSize: "cover", backgroundPosition: "center" }}
                              className="h-40 w-full border-b border-white/5 group-hover:scale-102 transition-transform duration-500"
                            />
                          ) : (
                            <div className="h-40 w-full bg-slate-800 grid place-items-center text-slate-600 border-b border-white/5">
                              <Heart size={32} />
                            </div>
                          )}

                          <div className="p-6 space-y-4 flex flex-col flex-1 justify-between">
                            {(() => {
                              const isAlreadyInCart = data.cart.some((cartItem: any) => cartItem.id === item.id || cartItem.slug === item.slug);
                              return (
                                <>
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-black uppercase tracking-widest text-rose-400">Store Asset</span>
                                      <span className="font-mono text-sm font-bold text-white">
                                        {money(item.priceCents, item.currency)}
                                      </span>
                                    </div>
                                    <h4
                                      onClick={() => router.push(`/store/product/${item.slug}`)}
                                      className="text-base font-black text-white hover:text-[color:var(--shell-accent)] cursor-pointer transition-colors leading-tight"
                                    >
                                      {item.title}
                                    </h4>
                                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Slug: {item.slug}</p>
                                  </div>

                                  {/* Direct purchase & Cart controls */}
                                  <div className="flex items-center gap-2 pt-1.5">
                                    <button
                                      onClick={() => handleDirectBuyProduct(item)}
                                      className="flex-1 py-2.5 rounded-2xl bg-[color:var(--shell-accent)] text-white hover:bg-[color:var(--shell-accent)]/80 text-[10px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] shadow-soft flex items-center justify-center gap-1.5"
                                    >
                                      <Check size={11} />
                                      <span>Buy Now</span>
                                    </button>
                                    <button
                                      onClick={() => handleToggleCartItem(item)}
                                      className={cn(
                                        "p-2.5 rounded-2xl border transition-all hover:scale-105 active:scale-95",
                                        isAlreadyInCart
                                          ? "border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)] shadow-glow"
                                          : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-[#ffcf70]/40 hover:bg-[#ffcf70]/10 hover:text-[#ffcf70]"
                                      )}
                                      title={isAlreadyInCart ? "Remove from Cart" : "Add to Cart"}
                                    >
                                      {isAlreadyInCart ? <Check size={14} /> : <ShoppingCart size={14} />}
                                    </button>
                                  </div>
                                </>
                              );
                            })()}

                            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                              <button
                                onClick={() => router.push(`/store/product/${item.slug}`)}
                                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest"
                              >
                                View Details
                              </button>
                              <button
                                onClick={async () => {
                                  await skyDB.deleteFavorite(item.id);
                                }}
                                className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-all"
                                title="Remove from favorites"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Saved Articles Tab */}
              {activeTab === "saved-articles" && (
                <motion.div
                  key="saved-articles"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                      <Bookmark size={24} className="text-amber-500" /> Bookmarks & Reading List
                    </h2>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{data.savedPosts.length} articles bookmarked</span>
                  </div>

                  {data.savedPosts.length === 0 ? (
                    <div className="p-16 rounded-[2rem] border border-dashed border-white/10 text-center space-y-4 bg-white/[0.01]">
                      <div className="mx-auto h-12 w-12 rounded-2xl bg-white/[0.03] border border-white/10 grid place-items-center text-slate-500">
                        <Bookmark size={20} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-300 font-bold text-base">Your reading list is empty</p>
                        <p className="text-slate-500 text-xs max-w-sm mx-auto">Save interesting blogs, essays, and creative case studies to read later.</p>
                      </div>
                      <button
                        onClick={() => router.push("/blogs")}
                        className="mt-2 px-5 py-2.5 rounded-full bg-white text-black hover:bg-amber-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest shadow-soft"
                      >
                        Explore Blogs
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {data.savedPosts.map((item: any) => {
                        const typeLabel =
                          item.type === "blogs"
                            ? "Blog Post"
                            : item.type === "writings"
                            ? "Essay / Writing"
                            : item.type === "casestudies"
                            ? "Case Study"
                            : "Article";

                        const typeColor =
                          item.type === "blogs"
                            ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5"
                            : item.type === "writings"
                            ? "text-[#ffd08a] border-[#ffd08a]/20 bg-[#ffd08a]/5"
                            : "text-[color:var(--shell-accent)] border-[color:var(--shell-accent-soft)] bg-[color:var(--shell-accent-bg)]";

                        return (
                          <div
                            key={item.id}
                            className="group rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all p-6 flex flex-col justify-between gap-6"
                          >
                            <div className="space-y-3.5">
                              <div className="flex items-center justify-between">
                                <span className={cn("px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border", typeColor)}>
                                  {typeLabel}
                                </span>
                                <span className="text-[10px] text-slate-500 font-semibold">
                                  {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ""}
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                <h4
                                  onClick={() => router.push(`/${item.type}/${item.slug}`)}
                                  className="text-lg font-black text-white hover:text-[color:var(--shell-accent)] cursor-pointer transition-colors leading-snug"
                                >
                                  {item.title}
                                </h4>
                                {item.summary && (
                                  <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                                    {item.summary}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                              <button
                                onClick={() => router.push(`/${item.type}/${item.slug}`)}
                                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest"
                              >
                                Read Article
                              </button>
                              <button
                                onClick={async () => {
                                  await skyDB.deleteSavedPost(item.slug);
                                }}
                                className="p-2 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-white transition-all"
                                title="Remove from Reading List"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === "settings" && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8 pb-12 w-full max-w-4xl mx-auto"
                >
                  {user ? (
                    <ProfileForm profile={profile || { id: user.id }} />
                  ) : (
                    <GuestProfileClient />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        )}
      </AnimatePresence>
        </div>

        {/* Global Footer for Classic Mode */}
        {layout === "classic" && !isMobilePortrait && footerData && (
          <footer className="w-full relative mx-auto px-6 pb-20 pt-16 mt-16 max-w-7xl">
            <div className="gradient-line" />
            <div className="flex flex-col justify-between gap-8 py-10 text-sm text-slate-300/80 md:flex-row md:items-center">
              <div className="space-y-2">
                <p className="font-bold text-white">{footerData.siteName}</p>
                <p>{footerData.footerText}</p>
              </div>
              <div className="flex flex-col gap-6 md:items-end">
                <div className="flex flex-wrap gap-6 font-medium">
                  {footerData.footerLinks.map((link) => (
                    <Link key={link.label} href={link.href} className="hover:text-[color:var(--shell-accent)] transition-colors">
                      {link.label}
                    </Link>
                  ))}
                </div>
                <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                  © {new Date().getFullYear()} {footerData.siteName}. All rights reserved.
                </p>
              </div>
            </div>
          </footer>
        )}
      </div>

      {/* Custom Note Creation Modal */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <div className="dashboard-modal-root fixed inset-0 z-[150] grid place-items-center p-4 sm:p-6 max-lg:items-end max-lg:pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNoteModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            {/* Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-900/90 shadow-2xl backdrop-blur-2xl flex flex-col max-h-[90vh]"
            >
              {/* Cover Preview */}
              <div 
                style={getCoverStyle(newNoteCoverImg)} 
                className="h-28 w-full border-b border-white/10 transition-all flex items-end p-4 relative"
              >
                {newNoteCoverImg && (
                  <button 
                    onClick={() => setNewNoteCoverImg("")}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-[10px] text-white font-bold uppercase tracking-widest transition-all"
                  >
                    Remove Cover
                  </button>
                )}
                <div className="h-10 w-10 rounded-xl bg-slate-900/80 grid place-items-center border border-white/10 backdrop-blur">
                  <StickyNote className="text-emerald-400" size={20} />
                </div>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-black text-white tracking-tight">Create New Note</h3>
                  <button onClick={() => setIsNoteModalOpen(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                    <X size={16} />
                  </button>
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Document Title</label>
                  <input
                    type="text"
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    placeholder="Untitled Note..."
                    className="w-full bg-black/40 border border-white/10 focus:border-[color:var(--shell-accent)] rounded-2xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none placeholder-slate-500 transition-colors"
                  />
                </div>

                {/* Cover Selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Select Cover Image</label>
                  <div className="grid grid-cols-4 gap-2">
                    {CURATED_COVERS.map(cover => (
                      <button
                        key={cover.id}
                        type="button"
                        onClick={() => setNewNoteCoverImg(cover.url)}
                        className={cn(
                          "h-10 rounded-xl overflow-hidden border relative transition-all hover:scale-105 active:scale-95",
                          newNoteCoverImg === cover.url ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white/10"
                        )}
                        style={getCoverStyle(cover.url)}
                        title={cover.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Content (Markdown supported)</label>
                  <textarea
                    value={newNoteValue}
                    onChange={(e) => setNewNoteValue(e.target.value)}
                    placeholder="Type your quick note here..."
                    rows={4}
                    className="w-full bg-black/40 border border-white/10 focus:border-[color:var(--shell-accent)] rounded-2xl p-4 text-sm text-white focus:outline-none placeholder-slate-500 transition-colors"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-white/5 bg-slate-900/40 flex justify-end gap-3">
                <button 
                  onClick={() => setIsNoteModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-bold uppercase tracking-widest text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveNote}
                  className="px-5 py-2.5 rounded-xl bg-[color:var(--shell-accent)] text-white hover:bg-[color:var(--shell-accent)]/80 text-xs font-bold uppercase tracking-widest transition-colors shadow-glow"
                >
                  Save Note
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* Custom Task Creation Modal */}
      <AnimatePresence>
        {isTodoModalOpen && (
          <div className="dashboard-modal-root fixed inset-0 z-[150] grid place-items-center p-4 sm:p-6 max-lg:items-end max-lg:pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTodoModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            {/* Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                  <CheckCircle2 className="text-blue-400" size={20} /> Add New Task
                </h3>
                <button onClick={() => setIsTodoModalOpen(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>
              
              <input
                type="text"
                value={newTodoValue}
                onChange={(e) => setNewTodoValue(e.target.value)}
                placeholder="What task needs to be focused on?"
                className="w-full bg-black/40 border border-white/10 focus:border-[color:var(--shell-accent)] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-slate-500 transition-colors"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveTodo();
                }}
              />
              
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setIsTodoModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-bold uppercase tracking-widest text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveTodo}
                  className="px-5 py-2.5 rounded-xl bg-[color:var(--shell-accent)] text-white hover:bg-[color:var(--shell-accent)]/80 text-xs font-bold uppercase tracking-widest transition-colors shadow-glow"
                >
                  Add Task
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Success Modal */}
      <AnimatePresence>
        {isCheckoutSuccessOpen && checkoutSuccessOrders && (
          <div className="dashboard-modal-root fixed inset-0 z-[150] grid place-items-center p-4 sm:p-6 max-lg:items-end max-lg:pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckoutSuccessOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            {/* Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-900/90 shadow-2xl backdrop-blur-2xl flex flex-col max-h-[90vh]"
            >
              {/* Dynamic Grid Background Overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:1.25rem_1.25rem]" />

              <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar flex-1 relative z-10 text-center">
                {/* Success Icon */}
                <div className="mx-auto h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 grid place-items-center text-emerald-400 mb-4 animate-pulse">
                  <CheckCircle2 size={32} />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tight">Order Placed Successfully!</h3>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto">
                    Your transaction was processed successfully. License keys for your digital products have been generated.
                  </p>
                </div>

                {/* Email Confirmation */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-300">
                  <span>Receipt Sent to:</span>
                  <span className="text-[color:var(--shell-accent)] font-semibold">{checkoutEmail}</span>
                </div>

                {/* Orders list */}
                <div className="space-y-3 text-left pt-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Order Items ({checkoutSuccessOrders.length})</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {checkoutSuccessOrders.map((order: any) => (
                      <div key={order.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                        <div className="flex justify-between items-start gap-4">
                          <span className="text-xs font-black text-white">{order.productTitle}</span>
                          <span className="font-mono text-xs font-bold text-emerald-400">{money(order.totalCents, order.currency)}</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-semibold">
                          <span>ID: {order.id}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] uppercase tracking-wider font-bold">License Active</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer text */}
                <p className="text-[10px] text-slate-500 italic leading-relaxed pt-2">
                  💡 A copy of your invoice has been sent to your email.
                </p>
              </div>

              <div className="p-6 border-t border-white/5 bg-slate-900/40 flex justify-end">
                <button 
                  onClick={() => setIsCheckoutSuccessOpen(false)}
                  className="px-6 py-3 rounded-xl bg-white text-black hover:bg-[color:var(--shell-accent)] hover:text-white text-xs font-bold uppercase tracking-widest transition-all shadow-glow hover:scale-105 active:scale-95"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notes display settings — mobile bottom sheet + desktop sidebar */}
      <AnimatePresence>
        {isNotesSidebarOpen && activeTab === "notes" && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNotesSidebarOpen(false)}
              className="lg:hidden fixed inset-0 z-[130] bg-black/60 backdrop-blur-sm"
              aria-label="Close notes options"
            />
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="account-settings-panel dashboard-m3-sheet lg:hidden fixed inset-x-0 bottom-0 z-[140] rounded-t-[1.75rem] border-t border-white/10 bg-slate-900/98 backdrop-blur-2xl shadow-2xl max-h-[min(85dvh,32rem)] overflow-y-auto custom-scrollbar pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
            >
              <div className="mx-auto mt-3 mb-2 h-1 w-10 rounded-full bg-white/20" aria-hidden />
              <div className="space-y-6 p-5 pt-2">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2 text-white font-bold text-sm">
                    <SlidersHorizontal size={18} className="text-emerald-400" />
                    Notes Display
                  </div>
                  <button onClick={() => setIsNotesSidebarOpen(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-slate-400">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sort By</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: "newest", label: "Newest First" },
                        { id: "oldest", label: "Oldest First" },
                        { id: "a-z", label: "Alphabetical (A-Z)" }
                      ].map(sort => (
                        <button 
                          key={sort.id}
                          onClick={() => setNotesSort(sort.id as typeof notesSort)}
                          className={cn(
                            "flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-sm font-medium",
                            notesSort === sort.id ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                          )}
                        >
                          {sort.label}
                          {notesSort === sort.id && <CheckCircle2 size={16} />}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Layout</label>
                    <div className="grid grid-cols-2 gap-3 bg-white/5 p-1.5 rounded-2xl border border-white/10">
                      <button 
                        onClick={() => setNotesView("grid")}
                        className={cn(
                          "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                          notesView === "grid" ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                        )}
                      >
                        <LayoutGrid size={24} />
                        <span className="text-[10px] font-bold tracking-widest uppercase">Grid</span>
                      </button>
                      <button 
                        onClick={() => setNotesView("list")}
                        className={cn(
                          "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                          notesView === "list" ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                        )}
                      >
                        <List size={24} />
                        <span className="text-[10px] font-bold tracking-widest uppercase">List</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: layout === "saas" ? "auto" : 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className={cn(
                "account-settings-panel shrink-0 relative hidden lg:block overflow-y-auto custom-scrollbar",
                layout === "saas" 
                  ? "lg:w-[320px] xl:w-[360px] h-fit mt-12 mr-6 xl:mr-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-xl shadow-2xl" 
                  : "w-[320px] h-full fixed top-0 bottom-0 right-0 border-l border-white/10 bg-slate-900/95 backdrop-blur-2xl z-50 shadow-2xl"
              )}
            >
              <div className={cn("space-y-6", layout === "saas" ? "p-6 lg:p-8 w-full" : "p-6 w-[320px]")}>
                <div className="flex items-center justify-between border-b border-white/10 pb-6">
                  <div className="flex items-center gap-2 text-white font-bold">
                    <SlidersHorizontal size={18} className="text-emerald-400" />
                    Notes Display
                  </div>
                  <button onClick={() => setIsNotesSidebarOpen(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-slate-400">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sort By</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: "newest", label: "Newest First" },
                        { id: "oldest", label: "Oldest First" },
                        { id: "a-z", label: "Alphabetical (A-Z)" }
                      ].map(sort => (
                        <button 
                          key={sort.id}
                          onClick={() => setNotesSort(sort.id as typeof notesSort)}
                          className={cn(
                            "flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-sm font-medium",
                            notesSort === sort.id ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                          )}
                        >
                          {sort.label}
                          {notesSort === sort.id && <CheckCircle2 size={16} />}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Layout</label>
                    <div className="grid grid-cols-2 gap-3 bg-white/5 p-1.5 rounded-2xl border border-white/10">
                      <button 
                        onClick={() => setNotesView("grid")}
                        className={cn(
                          "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                          notesView === "grid" ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                        )}
                      >
                        <LayoutGrid size={24} />
                        <span className="text-[10px] font-bold tracking-widest uppercase">Grid</span>
                      </button>
                      <button 
                        onClick={() => setNotesView("list")}
                        className={cn(
                          "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                          notesView === "list" ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                        )}
                      >
                        <List size={24} />
                        <span className="text-[10px] font-bold tracking-widest uppercase">List</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
