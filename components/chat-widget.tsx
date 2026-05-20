"use client";

import { usePathname, useRouter } from "next/navigation";
import { 
  MessageCircle, X, Send, Bot, Paperclip, 
  Image as ImageIcon, Trash2, StickyNote, 
  User as UserIcon, LogIn, Clock, Plus, 
  MoreVertical, Settings, Move, Maximize, 
  RefreshCw, Download, ExternalLink,
  Sparkles, Cloud, Smartphone,
  Briefcase, Compass, Layers, Mail,
  Gamepad2, Atom, ShoppingBag, BookOpen,
  PanelRight
} from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import chatData from "@/content/chat-data.json";
import type { SearchItem } from "@/lib/types";
import { skyDB, type ChatMessage } from "@/lib/idb";

const LinkIconMap: Record<string, React.ComponentType<any>> = {
  "StickyNote": StickyNote,
  "UserIcon": UserIcon,
  "Bot": Bot,
  "LogIn": LogIn,
  "ExternalLink": ExternalLink,
  "Briefcase": Briefcase,
  "Compass": Compass,
  "Download": Download,
  "Layers": Layers,
  "Mail": Mail,
  "Gamepad2": Gamepad2,
  "Atom": Atom,
  "ShoppingBag": ShoppingBag,
  "BookOpen": BookOpen
};

import dynamic from "next/dynamic";

const SaturnCanvas = dynamic(
  () => import("./saturn-canvas"),
  { 
    ssr: false,
    loading: () => <div className="h-16 w-16 sm:h-24 sm:w-24 bg-transparent" />
  }
);

export function ChatWidget() {
  const pathname = usePathname();
  
  const activeTheme = useMemo(() => {
    if (!pathname) return "fiesta";
    if (pathname === "/") return "fiesta";
    if (pathname.startsWith("/projects")) return "doodle";
    if (pathname.startsWith("/casestudies")) return "neon";
    if (pathname.startsWith("/blogs")) return "earth";
    if (pathname.startsWith("/writings")) return "paper";
    if (pathname.startsWith("/studio")) return "studio";
    if (pathname.startsWith("/store")) return "market";
    if (pathname.startsWith("/labs")) return "cosmos";
    if (pathname.startsWith("/about")) return "aurora";
    if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return "neon";
    return "fiesta";
  }, [pathname]);

  const themeStyles = useMemo(() => {
    const palette: Record<string, { accent: string; contrast: string }> = {
      fiesta: { accent: "#ffbe3d", contrast: "#25110d" },
      cosmos: { accent: "#7fd4ff", contrast: "#07111a" },
      earth: { accent: "#79d6a1", contrast: "#082018" },
      aurora: { accent: "#79d6a1", contrast: "#082018" },
      doodle: { accent: "#94a3b8", contrast: "#ffffff" },
      neon: { accent: "#3bf4fb", contrast: "#04181a" },
      studio: { accent: "#ff9a5a", contrast: "#2b120b" },
      market: { accent: "#ffcf70", contrast: "#2b1907" },
      paper: { accent: "#ffd08a", contrast: "#2c1906" },
    };
    const colors = palette[activeTheme] || palette.fiesta;
    return {
      "--shell-accent": colors.accent,
      "--shell-accent-contrast": colors.contrast,
    } as React.CSSProperties;
  }, [activeTheme]);

  const router = useRouter();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [localInput, setLocalInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [searchItems, setSearchItems] = useState<SearchItem[]>([]);
  const [attachment, setAttachment] = useState<{ id: string, name: string, data: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [placement, setPlacement] = useState<"left" | "right">("right");
  const [size, setSize] = useState<"compact" | "default">("default");
  const [layout, setLayout] = useState<"popup" | "sidebar">("popup");
  const [mobileWidgetEnabled, setMobileWidgetEnabled] = useState<boolean>(true);
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [currentMode, setCurrentMode] = useState<"light" | "dark">("dark");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const getMode = () => {
      if (typeof document !== "undefined") {
        return (document.documentElement.dataset.mode as "light" | "dark") || "dark";
      }
      return "dark";
    };
    const getMobileWidget = () => {
      if (typeof document !== "undefined") {
        return document.documentElement.dataset.mobileWidget !== "disabled";
      }
      return true;
    };
    const getDockOpen = () => {
      if (typeof document !== "undefined") {
        return document.documentElement.dataset.mobileDockOpen === "true";
      }
      return false;
    };
    
    setCurrentMode(getMode());
    setMobileWidgetEnabled(getMobileWidget());
    setIsDockOpen(getDockOpen());

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "data-mode") {
          setCurrentMode(getMode());
        }
        if (mutation.attributeName === "data-mobile-widget") {
          setMobileWidgetEnabled(getMobileWidget());
        }
        if (mutation.attributeName === "data-mobile-dock-open") {
          setIsDockOpen(getDockOpen());
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-mode", "data-mobile-widget", "data-mobile-dock-open"]
    });

    return () => observer.disconnect();
  }, []);


  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedMenu = menuRef.current && menuRef.current.contains(target);
      const clickedSidebar = sidebarRef.current && sidebarRef.current.contains(target);

      if (!clickedMenu && !clickedSidebar) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  // Load Settings from LocalStorage
  useEffect(() => {
    const savedPlacement = localStorage.getItem("sky_chat_placement") as "left" | "right";
    const savedSize = localStorage.getItem("sky_chat_size") as "compact" | "default";
    const savedLayout = localStorage.getItem("sky_chat_layout") as "popup" | "sidebar";
    const savedMobile = localStorage.getItem("sky_mobile_widget");
    if (savedPlacement) setPlacement(savedPlacement);
    if (savedSize) setSize(savedSize);
    if (savedLayout) setLayout(savedLayout);
    if (savedMobile) setMobileWidgetEnabled(savedMobile !== "disabled");
  }, []);

  // Set HTML attributes for layout sidebar mode to adjust page margins/padding
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (isOpen && layout === "sidebar") {
      root.dataset.chatSidebarOpen = "true";
      root.dataset.chatPlacement = placement;
      root.dataset.chatMenuOpen = isMenuOpen ? "true" : "false";
    } else {
      root.dataset.chatSidebarOpen = "false";
      delete root.dataset.chatPlacement;
      delete root.dataset.chatMenuOpen;
    }
    
    return () => {
      root.dataset.chatSidebarOpen = "false";
      delete root.dataset.chatPlacement;
      delete root.dataset.chatMenuOpen;
    };
  }, [isOpen, layout, placement, isMenuOpen]);

  const togglePlacement = () => {
    const newPlacement = placement === "right" ? "left" : "right";
    setPlacement(newPlacement);
    localStorage.setItem("sky_chat_placement", newPlacement);
  };

  const toggleSize = () => {
    const newSize = size === "default" ? "compact" : "default";
    setSize(newSize);
    localStorage.setItem("sky_chat_size", newSize);
  };

  const toggleLayout = () => {
    const newLayout = layout === "popup" ? "sidebar" : "popup";
    setLayout(newLayout);
    localStorage.setItem("sky_chat_layout", newLayout);
  };

  const toggleMobileWidget = () => {
    const next = !mobileWidgetEnabled;
    setMobileWidgetEnabled(next);
    localStorage.setItem("sky_mobile_widget", next ? "enabled" : "disabled");
    if (typeof document !== "undefined") {
      document.documentElement.dataset.mobileWidget = next ? "enabled" : "disabled";
    }
  };

  const [showHistory, setShowHistory] = useState(false);

  const loadHistory = async () => {
    try {
      const history = await skyDB.getAllMessages();
      if (history.length > 0) {
        setMessages(history);
        setShowHistory(true);
      }
      setIsMenuOpen(false);
    } catch (e) {
      console.warn("SkyDB: Failed to load chat history", e);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setShowHistory(false);
    setIsMenuOpen(false);
  };

  // Auto-focus when chat opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Check initial connection status
  useEffect(() => {
    const checkStatus = async () => {
      // 1. Check if we already know the quota is exceeded from a previous attempt
      if (localStorage.getItem('sky_ai_quota_exceeded') === 'true') {
        setStatus('offline');
        return;
      }

      try {
        const res = await fetch('/api/chat');
        setStatus(res.ok ? 'online' : 'offline');
      } catch (e) {
        setStatus('offline');
      }
    };
    checkStatus();
  }, []);

  // Fetch search items for keyword matching
  useEffect(() => {
    const fetchSearchItems = async () => {
      try {
        const res = await fetch('/api/search');
        const data = await res.json();
        if (Array.isArray(data)) {
          setSearchItems(data);
        }
      } catch (e) {
        console.warn("Sky AI: Failed to fetch search index for local matching.");
      }
    };
    fetchSearchItems();
  }, []);

  // Keyboard Shortcuts (Ctrl+K to toggle, Esc to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle with Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        toggleChat();
      }
      // Close with Escape if open
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Dynamic suggestions based on current page and active theme mode
  const suggestions = useMemo(() => {
    const ps = chatData.pageSuggestions;
    let baseSuggestions: string[] = [];

    if (pathname.includes("/blog") || pathname.includes("/article")) {
      baseSuggestions = ps.blogs;
    } else if (pathname.includes("/products") || pathname.includes("/shop") || pathname.includes("/store")) {
      baseSuggestions = ps.products;
    } else if (pathname.includes("/casestudies") || pathname.includes("/projects")) {
      baseSuggestions = ps.projects;
    } else if (pathname.includes("/about")) {
      baseSuggestions = ps.about;
    } else if (pathname.includes("/login")) {
      baseSuggestions = (ps as any).login || ps.default;
    } else if (pathname.includes("/account")) {
      baseSuggestions = (ps as any).account || ps.default;
    } else {
      baseSuggestions = ps.default;
    }

    // Filter out active mode recommendation to suggest the alternative
    return baseSuggestions.filter(suggestion => {
      if (currentMode === "dark") {
        return suggestion !== "Switch to Dark Mode";
      } else {
        return suggestion !== "Switch to Light Mode";
      }
    });
  }, [pathname, currentMode]);


  const getFallbackAnswer = (text: string) => {
    const lowerText = text.toLowerCase();
    
    // 1. Dynamic Content Search (Matching Keywords)
    const matches = searchItems.filter(item => {
      const inTitle = item.title.toLowerCase().includes(lowerText);
      const inSummary = item.summary?.toLowerCase().includes(lowerText);
      const inTags = item.tags?.some(tag => tag.toLowerCase().includes(lowerText));
      
      // Also check individual words if query is multi-word
      const words = lowerText.split(/\s+/).filter(w => w.length > 2);
      const wordMatch = words.length > 0 && words.some(word => 
        item.title.toLowerCase().includes(word) || 
        item.tags?.some(tag => tag.toLowerCase().includes(word))
      );

      return inTitle || inSummary || inTags || wordMatch;
    }).slice(0, 3);

    const dynamicLinks = matches.map(m => ({ 
      label: `${m.type.charAt(0).toUpperCase() + m.type.slice(1)}: ${m.title}`, 
      url: m.href 
    }));

    // 2. Check Sub-Topics (Follow-ups) first
    for (const [key, value] of Object.entries(chatData.subTopics)) {
      if (lowerText.includes(key)) {
        return { 
          content: value as string,
          links: dynamicLinks.length > 0 ? dynamicLinks : undefined
        };
      }
    }

    // 3. Check Main Topics
    for (const [, topicData] of Object.entries(chatData.topics)) {
      if ((topicData as any).keywords.some((keyword: string) => lowerText.includes(keyword))) {
        return { 
          content: (topicData as any).answer as string,
          links: [...((topicData as any).links || []), ...dynamicLinks]
        };
      }
    }

    // 4. If no topic match but we have dynamic matches
    if (dynamicLinks.length > 0) {
      return {
        content: `I found some items on the site that might be relevant to your search:`,
        links: dynamicLinks
      };
    }

    return { content: chatData.default };
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const toggleChat = () => {
    if (!isOpen) {
      // 1. Instant check from memory
      if (localStorage.getItem('sky_ai_quota_exceeded') === 'true') {
        setStatus('offline');
      }
      
      // 2. Background probe (don't block the UI)
      fetch('/api/chat')
        .then(res => res.json())
        .then(data => {
          if (data.type === 'insufficient_quota' || data.status === 'offline') {
            setStatus('offline');
            if (data.type === 'insufficient_quota') localStorage.setItem('sky_ai_quota_exceeded', 'true');
          }
        })
        .catch(() => setStatus('offline'));
    }
    setIsOpen(!isOpen);
  };

  const handleCommandResponse = async (response: string, action: () => void, userContent: string, links?: Array<{label: string, url: string}>) => {
    setIsLoading(true);
    setLocalInput("");
    
    const userMsg: ChatMessage = { 
      id: `u-${Date.now()}`, 
      role: 'user', 
      content: userContent, 
      timestamp: Date.now() 
    };
    setMessages(prev => [...prev, userMsg]);
    await skyDB.saveMessage(userMsg);
    
    setTimeout(() => {
      const msgId = `cmd-${Date.now()}`;
      const botMsg: ChatMessage = { 
        id: msgId, 
        role: 'assistant', 
        content: "", 
        timestamp: Date.now(),
        links: links
      };
      setMessages(prev => [...prev, botMsg]);
      setIsLoading(false);
      
      let currentText = "";
      let i = 0;
      const interval = setInterval(async () => {
        if (i < response.length) {
          currentText += response[i];
          setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: currentText } : m));
          i++;
        } else {
          clearInterval(interval);
          // Save final bot message
          await skyDB.saveMessage({ ...botMsg, content: currentText, links });
          // TRIGGER ACTION ONLY AFTER TYPING IS FINISHED
          setTimeout(action, 400); 
        }
      }, 25);
    }, 1000);
  };

  const [ghostText, setGhostText] = useState("");
  const possibleCommands = useMemo(() => [
    "switch to dark mode",
    "switch to light mode",
    "switch to fiesta theme",
    "switch to cosmos theme",
    "switch to neon theme",
    "switch to earth theme",
    "switch to aurora theme",
    "switch to doodle theme",
    "switch to studio theme",
    "switch to market theme",
    "switch to paper theme",
    "toggle fullscreen",
    "toggle full width",
    "close chatbot",
    "minimize chat"
  ], []);

  const handleDownloadMD = () => {
    const rawNote = localInput.substring(6).trim();
    if (!rawNote) return;

    const dateStr = new Date().toISOString().split('T')[0];
    const mdContent = `---
title: Quick Note - ${dateStr}
date: ${new Date().toLocaleString()}
type: quick-note
---

${rawNote}
`;

    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `note-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSend = async (content: string) => {
    if (!content.trim() || isLoading) return;
    setGhostText("");

    const lowerContent = content.toLowerCase().replace(/[?,.!]/g, "").trim();

    // --- GREETING & DATA-DRIVEN INTERACTIVE TOUR FUNNEL ---
    const tours = (chatData as any).interactiveTours || {};
    
    // 1. Greeting Match
    const isGreeting = tours.greeting?.keywords?.some((g: string) => 
      lowerContent === g || lowerContent.startsWith(g + " ")
    );

    if (isGreeting && tours.greeting) {
      handleCommandResponse(tours.greeting.answer, () => {}, content, tours.greeting.links);
      return;
    }

    // 2. Recruiter Match
    const isRecruiter = tours.recruiter?.keywords?.some((k: string) => 
      lowerContent.includes(k) || lowerContent === k
    );

    if (isRecruiter && tours.recruiter) {
      handleCommandResponse(tours.recruiter.answer, () => {}, content, tours.recruiter.links);
      return;
    }

    // 3. Visitor Match
    const isVisitor = tours.visitor?.keywords?.some((k: string) => 
      lowerContent.includes(k) || lowerContent === k
    );

    if (isVisitor && tours.visitor) {
      handleCommandResponse(tours.visitor.answer, () => {}, content, tours.visitor.links);
      return;
    }

    // Mapping suggestions to magic commands
    if (lowerContent === "create a note") { setLocalInput("/note "); inputRef.current?.focus(); return; }
    if (lowerContent === "draft project brief") { setLocalInput("/brief "); inputRef.current?.focus(); return; }
    if (lowerContent === "view graph") { handleSend("/graph"); return; }
    if (lowerContent === "add to album") { setLocalInput("/album "); inputRef.current?.focus(); return; }
    if (lowerContent === "view my dashboard") { handleSend("/account"); return; }

    // --- COMMAND INTELLIGENCE: THEME & MODE ---
    
    // 1. Appearance Mode (Light/Dark)
    if (lowerContent.includes("light mode") || lowerContent.includes("switch to light")) {
      handleCommandResponse("Switching to **Light Mode** for you... ☀️", () => {
        document.documentElement.dataset.mode = "light";
        window.localStorage.setItem("sky-mode", "light");
      }, content);
      return;
    }
    if (lowerContent.includes("dark mode") || lowerContent.includes("switch to dark")) {
      handleCommandResponse("Turning on **Dark Mode**... 🌙", () => {
        document.documentElement.dataset.mode = "dark";
        window.localStorage.setItem("sky-mode", "dark");
      }, content);
      return;
    }

    // 2. Dynamic Themes (Vibes)
    const themes = ["fiesta", "cosmos", "earth", "aurora", "neon", "doodle", "studio", "market", "paper"];
    const targetTheme = themes.find(t => lowerContent.includes(t));
    
    if (targetTheme && (lowerContent.includes("theme") || lowerContent.includes("vibe") || lowerContent.includes("change to"))) {
      handleCommandResponse(`Initializing the **${targetTheme.charAt(0).toUpperCase() + targetTheme.slice(1)}** vibe... ✨`, () => {
        const bg = document.querySelector('.site-bg');
        if (bg) {
          themes.forEach(t => bg.classList.remove(`theme-${t}`));
          bg.classList.add(`theme-${targetTheme}`);
          bg.setAttribute('data-theme', targetTheme);
        }
      }, content);
      return;
    }

    // 2b. Advanced Layout Commands (Fullscreen & Full Width)
    if (lowerContent.includes("fullscreen")) {
      handleCommandResponse(
        document.fullscreenElement 
          ? "Exiting **Fullscreen** mode... 🖥️" 
          : "Entering **Fullscreen** mode for an immersive experience... 🖥️", 
        () => {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
              console.warn(`Error attempting to enable fullscreen: ${err.message}`);
            });
          } else {
            document.exitFullscreen();
          }
        }, content
      );
      return;
    }

    if (lowerContent.includes("full width")) {
      const isFullWidth = document.documentElement.dataset.fullWidth === "true";
      handleCommandResponse(
        isFullWidth 
          ? "Switching back to **Standard Width** layout... ↔️" 
          : "Expanding to **Full Width** content layout... ↔️", 
        () => {
          const newState = !isFullWidth;
          document.documentElement.dataset.fullWidth = newState.toString();
          window.localStorage.setItem("sky-full-width", newState.toString());
        }, content
      );
      return;
    }

    // 2c. IndexedDB Persistence Commands
    if (lowerContent.includes("clear chat") || lowerContent.includes("reset history")) {
      handleCommandResponse("Clearing your local chat history... 🧹", async () => {
        await skyDB.clearChat();
        setMessages([]);
      }, content);
      return;
    }

    if (lowerContent.startsWith("/note") || lowerContent.startsWith("remember") || lowerContent.startsWith("save note")) {
      const noteContent = content.replace(/^\/note |^remember |^save note /i, "").trim();
      if (noteContent) {
        const isGuest = !session?.user;
        const msg = isGuest
          ? `I've successfully saved that as a **Quick Note** to your local **Guest Account**!\n\n*"${noteContent}"*\n\nSince you are a guest user, would you like to view this note in your **Guest Profile Dashboard**?`
          : `I've successfully saved that as a **Quick Note** for you!\n\n*"${noteContent}"*`;

        const links = isGuest
          ? [{ label: "Go to Guest Dashboard", url: "/account", icon: "UserIcon" }]
          : undefined;

        handleCommandResponse(msg, async () => {
          await skyDB.saveNote({
            id: `note-${Date.now()}`,
            content: noteContent,
            timestamp: Date.now()
          });
        }, content, links);
      } else {
        handleCommandResponse("What would you like me to remember? (Usage: /note [your idea])", () => {}, content);
      }
      return;
    }

    // 2d. Auth Commands
    if (lowerContent.includes("login") || lowerContent.includes("sign in")) {
      handleCommandResponse("Redirecting you to the secure login portal...", () => {
        router.push("/login");
      }, content);
      return;
    }
    if (lowerContent.includes("account") || lowerContent.includes("dashboard") || lowerContent.includes("my profile")) {
      handleCommandResponse("Opening your personal dashboard...", () => {
        router.push("/account");
      }, content);
      return;
    }

    // 3. UI Utility Commands (Close/Minimize)
    if (lowerContent === "close" || lowerContent === "bye" || lowerContent.includes("minimize chat") || lowerContent.includes("close chatbot")) {
      handleCommandResponse("Goodbye! Closing the chat window now...", () => {
        setTimeout(() => setIsOpen(false), 800);
      }, content);
      return;
    }

    // 4. Article Context Commands
    const isArticlePage = window.location.pathname.includes("blog") || window.location.pathname.includes("article");
    if (isArticlePage) {
      if (lowerContent.includes("print") || lowerContent.includes("pdf")) {
        handleCommandResponse("Preparing your document (PDF/Print) for you...", () => {
          window.print();
        }, content);
        return;
      }
      if (lowerContent.includes("copy link") || lowerContent.includes("share")) {
        handleCommandResponse("Link copied to your clipboard!", () => {
          navigator.clipboard.writeText(window.location.href);
        }, content);
        return;
      }
      if (lowerContent.includes("reading mode") || lowerContent.includes("zen")) {
        handleCommandResponse("Activating **Reading Mode**...", () => {
          document.body.classList.toggle("reading-mode-active");
          const header = document.querySelector(".site-header");
          if (header) header.classList.toggle("opacity-0");
          const bg = document.querySelector(".site-bg");
          if (bg) bg.classList.toggle("bg-white");
        }, content);
        return;
      }
    }

    // 5. Semantic Navigation Commands
    const navMap: Record<string, string> = {
      "home": "/",
      "project": "/projects",
      "blog": "/blogs",
      "blogs": "/blogs",
      "article": "/blogs",
      "articles": "/blogs",
      "about": "/about",
      "store": "/store",
      "shop": "/store",
      "product": "/store",
      "contact": "/contact",
      "casestudy": "/casestudies",
      "casestudies": "/casestudies",
      "lab": "/labs",
      "labs": "/labs",
      "writing": "/writings",
      "writings": "/writings"
    };

    const targetPath = Object.entries(navMap).find(([key]) => {
      const clean = lowerContent.replace(/go to |open |view |show |me |the /g, "").trim();
      return clean === key || clean === `${key}s` || (key.endsWith('y') && clean === key.slice(0, -1) + 'ies') || (key.endsWith('ies') && clean === key.slice(0, -3) + 'y');
    });
    
    if (targetPath) {
      const [label, path] = targetPath;
      handleCommandResponse(`Excellent choice! Teleporting you to the **${label.toUpperCase()}** section...`, () => {
        router.push(path);
      }, content);
      return;
    }

    // --- ADD USER MESSAGE IMMEDIATELY ---
    const userMsg: ChatMessage = { 
      id: `u-${Date.now()}`, 
      role: 'user', 
      content, 
      timestamp: Date.now(),
      attachments: attachment ? [attachment.id] : undefined
    };
    
    setMessages(prev => [...prev, userMsg]);
    await skyDB.saveMessage(userMsg);
    
    // Save attachment if exists
    if (attachment) {
      await skyDB.saveAttachment({
        id: attachment.id,
        name: attachment.name,
        type: 'image',
        data: attachment.data,
        timestamp: Date.now()
      });
      setAttachment(null);
    }

    setLocalInput("");
    setGhostText("");

    // 0. If already offline or quota known to be exceeded, use the fallback handler with delay
    if (status === 'offline' || localStorage.getItem('sky_ai_quota_exceeded') === 'true') {
      console.log("[ChatWidget] Persistent Quota Limit detected, using offline fallback.");
      handleOfflineFallback(content);
      return;
    }

    setIsLoading(true);

    let currentBotMsgId = `a-${Date.now()}`;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, userMsg],
          context: {
            page: pathname,
            suggestions
          }
        }),
      });

      console.log(`[ChatWidget] API Status: ${response.status}`);

      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.type === 'insufficient_quota' || errorData.code === 'insufficient_quota' || errorData.error?.includes('quota')) {
          setStatus('offline');
          localStorage.setItem('sky_ai_quota_exceeded', 'true');
        }
        throw new Error(errorData.error || "API Response was JSON, expected stream.");
      }

      setStatus('online');

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let botContent = "";
      let firstChunkChecked = false;
      
      // Add an initial empty bot message
      setMessages(prev => [...prev, { id: currentBotMsgId, role: 'assistant', content: "", timestamp: Date.now() }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lowerChunk = chunk.toLowerCase();
        
        // CHECK CONTENT FOR ERROR (Even if status was 200)
        if (!firstChunkChecked || chunk.trim().startsWith('{')) {
          if (lowerChunk.includes('error') || lowerChunk.includes('quota') || lowerChunk.includes('rate_limit') || chunk.trim().startsWith('{')) {
            console.warn("[ChatWidget] Error content detected in response:", chunk);
            // Save quota exceeded state
            if (lowerChunk.includes('quota')) {
              localStorage.setItem('sky_ai_quota_exceeded', 'true');
            }
            throw new Error("API Limit detected: " + chunk);
          }
          firstChunkChecked = true;
        }

        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('0:')) {
            const contentPart = line.substring(3).replace(/^"|"$/g, '').replace(/\\n/g, '\n');
            botContent += contentPart;
          } else if (line.trim() && !/^[a-z1-9]:/.test(line)) {
            botContent += line;
          }
          setMessages(prev => prev.map(m => m.id === currentBotMsgId ? { ...m, content: botContent } : m));
        }
      }

      // Save bot message to DB
      await skyDB.saveMessage({
        id: currentBotMsgId,
        role: 'assistant',
        content: botContent,
        timestamp: Date.now()
      });

      // Final check: If we finished the stream but got no content, it's likely a silent error
      if (botContent.trim() === "") {
        console.warn("[ChatWidget] Empty response - triggering silent fallback.");
        handleOfflineFallback(content, currentBotMsgId);
        return;
      }
    } catch (err: any) {
      console.error("[ChatWidget] Error encountered, switching to Sky Core:", err);
      handleOfflineFallback(content, currentBotMsgId, err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkClick = (e: React.MouseEvent, url: string, label: string) => {
    e.preventDefault();
    
    if (url.startsWith("#")) {
      handleSend(label);
      return;
    }
    
    // Add a creative navigation message
    const navId = `nav-${Date.now()}`;
    setMessages(prev => [...prev, { 
      id: navId, 
      role: 'assistant', 
      content: `Excellent choice! Preparing the **${label}** for you...`,
      timestamp: Date.now()
    }]);

    // Small delay for the animation to be felt
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push(url);
    }, 1000);
  };

  const handleOfflineFallback = (userContent: string, botMsgIdToDelete?: string, error?: any) => {
    setStatus('offline');
    setIsLoading(true);
    
    if (error?.message?.toLowerCase().includes('quota') || error?.message?.includes('Empty response')) {
      localStorage.setItem('sky_ai_quota_exceeded', 'true');
    }
    
    // Clear any partial/broken bubble immediately
    if (botMsgIdToDelete) {
      setMessages(prev => prev.filter(m => m.id !== botMsgIdToDelete));
    }
    
    // Simulate a "searching" delay for natural feel
    setTimeout(() => {
      const fallback = getFallbackAnswer(userContent);
      const fallbackId = `a-err-${Date.now()}`;
      
      // Add empty message for typewriter effect
      setMessages(prev => [...prev, { 
        id: fallbackId, 
        role: 'assistant', 
        content: "",
        timestamp: Date.now(),
        links: (fallback as any).links
      }]);
      
      setIsLoading(false);

      // Typewriter Effect
      let currentText = "";
      const fullText = fallback.content;
      let charIndex = 0;
      
      const typingInterval = setInterval(async () => {
        if (charIndex < fullText.length) {
          currentText += fullText.charAt(charIndex);
          setMessages(prev => prev.map(m => m.id === fallbackId ? { ...m, content: currentText } : m));
          charIndex++;
        } else {
          clearInterval(typingInterval);
          
          // Save to DB
          await skyDB.saveMessage({
            id: fallbackId,
            role: 'assistant',
            content: fullText,
            timestamp: Date.now()
          });

          // Once typing is done, show follow-ups if any
          const topic = Object.values(chatData.topics).find((t: any) => t.answer === fullText);
          if (topic && (topic as any).followUps) {
            setTimeout(async () => {
              const followUpId = `a-follow-${Date.now()}`;
              const followUpContent = "You might also want to know: " + (topic as any).followUps.join(", ");
              setMessages(prev => [...prev, { 
                id: followUpId, 
                role: 'assistant', 
                content: followUpContent,
                timestamp: Date.now()
              }]);
              await skyDB.saveMessage({
                id: followUpId,
                role: 'assistant',
                content: followUpContent,
                timestamp: Date.now()
              });
            }, 500);
          }
        }
      }, 25); // 25ms per character for a smooth "typed" feel
    }, 1200);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment({
          id: `img-${Date.now()}`,
          name: file.name,
          data: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const renderFormattedContent = (content: string) => {
    if (!content) return null;
    
    // Split by ** to find bold matches
    const boldParts = content.split(/\*\*([^*]+)\*\*/g);
    
    return boldParts.map((part, index) => {
      // Every odd index is a bold group
      if (index % 2 === 1) {
        return (
          <span 
            key={index} 
            className="mx-0.5 inline-block rounded-md border border-[color:var(--shell-accent)]/30 bg-[color:var(--shell-accent)]/10 px-1.5 py-0.5 text-xs font-bold text-[color:var(--shell-accent)] shadow-glow-sm"
          >
            {part}
          </span>
        );
      }
      
      // Handle italics and quotes with *
      const italicParts = part.split(/\*([^*]+)\*/g);
      return italicParts.map((subPart, subIndex) => {
        if (subIndex % 2 === 1) {
          const isQuote = subPart.startsWith('"') && subPart.endsWith('"');
          return (
            <span 
              key={subIndex} 
              className={cn(
                "text-slate-300 font-medium italic", 
                isQuote && "block border-l-2 border-[color:var(--shell-accent)]/50 bg-white/5 pl-3 py-1.5 my-2 rounded-r-lg not-italic text-sm text-[color:var(--shell-accent)] font-semibold"
              )}
            >
              {subPart}
            </span>
          );
        }
        return subPart;
      });
    });
  };

  const renderSettingsInline = () => (
    <motion.div
      ref={sidebarRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
      className="flex flex-col flex-1 text-white select-none overflow-y-auto"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-xl border border-white/10 bg-white/5 text-[color:var(--shell-accent)]">
            <Settings size={13} />
          </span>
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-300">Preferences</p>
        </div>
        <button 
          onClick={() => setIsMenuOpen(false)}
          className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-none">
        {/* Controls */}
        <div className="space-y-3">
          <div className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Layout & View</div>
          
          {/* Placement Row */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
              <Move size={12} className="text-slate-400" />
              <span>Placement</span>
            </div>
            <button 
              onClick={togglePlacement}
              className="px-2 py-0.5 rounded bg-[color:var(--shell-accent)] text-[8px] font-black uppercase text-[color:var(--shell-accent-contrast)] hover:scale-105 active:scale-95 transition-all shadow-md shadow-[color:var(--shell-accent)]/20"
            >
              {placement}
            </button>
          </div>

          {/* Interface size Row */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
              <Maximize size={12} className="text-slate-400" />
              <span>Interface</span>
            </div>
            <button 
              onClick={toggleSize}
              className="px-2 py-0.5 rounded bg-[color:var(--shell-accent)] text-[8px] font-black uppercase text-[color:var(--shell-accent-contrast)] hover:scale-105 active:scale-95 transition-all shadow-md shadow-[color:var(--shell-accent)]/20"
            >
              {size}
            </button>
          </div>

          {/* Chat Layout Row */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
              <Layers size={12} className="text-slate-400" />
              <span>Layout</span>
            </div>
            <button 
              onClick={toggleLayout}
              className="px-2 py-0.5 rounded bg-[color:var(--shell-accent)] text-[8px] font-black uppercase text-[color:var(--shell-accent-contrast)] hover:scale-105 active:scale-95 transition-all shadow-md shadow-[color:var(--shell-accent)]/20"
            >
              {layout}
            </button>
          </div>

          {/* Mobile Widget Row */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
              <Smartphone size={12} className="text-slate-400" />
              <span>Mobile View</span>
            </div>
            <button 
              onClick={toggleMobileWidget}
              className="px-2 py-0.5 rounded bg-[color:var(--shell-accent)] text-[8px] font-black uppercase text-[color:var(--shell-accent-contrast)] hover:scale-105 active:scale-95 transition-all shadow-md shadow-[color:var(--shell-accent)]/20"
            >
              {mobileWidgetEnabled ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        <div className="h-px bg-white/10" />

        {/* Session Actions */}
        <div className="space-y-2">
          <div className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Session Data</div>
          
          <button 
            onClick={loadHistory}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-200 bg-white/5 border border-white/5 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all text-left"
          >
            <Clock size={12} className="text-slate-400 shrink-0" />
            <span>Load Chat History</span>
          </button>

          <button 
            onClick={startNewChat}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-200 bg-white/5 border border-white/5 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all text-left"
          >
            <RefreshCw size={12} className="text-slate-400 shrink-0" />
            <span>Start New Session</span>
          </button>

          <button 
            onClick={() => {
              if (confirm("Are you sure you want to delete all chat history?")) {
                startNewChat();
                skyDB.clearChat();
                setIsMenuOpen(false);
              }
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/10 hover:text-rose-300 transition-all text-left"
          >
            <Trash2 size={12} className="text-rose-400 shrink-0" />
            <span>Wipe Local History</span>
          </button>
        </div>
      </div>
    </motion.div>
  );

  // Keep legacy function name for compatibility but not used as separate panel
  const renderSettingsSidebar = renderSettingsInline;

  return (
    <div 
      style={{
        ...themeStyles,
        bottom: (isDockOpen && isMobile) ? "180px" : undefined
      }}
      className={cn(
        "chat-widget-container fixed bottom-24 md:bottom-6 z-[110] flex flex-col items-end transition-all duration-500 ease-in-out",
        !mobileWidgetEnabled && "hidden",
        placement === "right"
          ? (layout === "sidebar" ? "right-0.5" : "right-4 md:right-6")
          : (layout === "sidebar" ? "left-0.5 items-start" : "left-4 md:left-6 items-start")
      )}
    >
      {/* The Chat Window Wrapper */}
      <div className="flex items-stretch gap-4">
        
        {/* Main Chat Window */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20, transformOrigin: placement === "right" ? "bottom right" : "bottom left" }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
              className={cn(
                "chat-widget-window mb-5 flex flex-col rounded-[1.5rem] border border-white/10 bg-[color:var(--shell-bg)] p-4 shadow-glow backdrop-blur-2xl overflow-hidden",
                layout === "sidebar"
                  ? "h-[calc(100vh-240px)] w-[calc(100vw-2rem)] sm:w-80 md:w-80"
                  : size === "default"
                    ? "h-[75vh] max-h-[650px] w-[calc(100vw-2rem)] sm:w-[420px]"
                    : "h-[50vh] max-h-[400px] w-[320px]"
              )}
            >
            <div className="mb-4 flex flex-col gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <div className="chat-widget-accent-dark grid h-10 w-10 place-items-center rounded-full bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] shadow-glow">
                    <Bot size={22} />
                  </div>
                  <div className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[color:var(--shell-bg)]",
                    status === 'online' ? "bg-emerald-500" : status === 'offline' ? "bg-blue-500" : "bg-slate-500 animate-pulse"
                  )} />
                </div>

                <div className="flex-1 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white tracking-tight">Sky AI</h3>
                      <div className={cn(
                        "flex items-center gap-1 rounded-full px-1.5 py-0.5 border transition-all duration-500",
                        status === 'online' ? "bg-emerald-500/10 border-emerald-500/20" : "bg-blue-500/10 border-blue-500/20"
                      )}>
                        <div className={cn(
                          "h-1 w-1 rounded-full animate-pulse", 
                          status === 'online' ? "bg-emerald-500" : status === 'offline' ? "bg-blue-500" : "bg-slate-500"
                        )} />
                        <span className={cn(
                          "text-[7px] font-black uppercase tracking-tighter",
                          status === 'online' ? "text-emerald-400" : "text-blue-400"
                        )}>
                          {status === 'online' ? 'Live' : status === 'offline' ? 'Core' : '...'}
                        </span>
                      </div>
                    </div>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Assistant</p>
                  </div>
                  
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={toggleLayout}
                        title={layout === "sidebar" ? "Switch to popup" : "Switch to sidebar"}
                        className={cn(
                          "p-2 rounded-xl transition-all hover:bg-white/5",
                          layout === "sidebar" ? "text-[color:var(--shell-accent)] bg-[color:var(--shell-accent)]/10" : "text-slate-500"
                        )}
                      >
                        <PanelRight size={16} />
                      </button>
                    <div className="relative" ref={menuRef}>
                      <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={cn(
                          "p-2 rounded-xl transition-all hover:bg-white/5",
                          isMenuOpen ? "text-white bg-white/10 shadow-glow" : "text-slate-500"
                        )}
                      >
                        <MoreVertical size={18} />
                      </button>

                      <AnimatePresence>
                        {isMenuOpen && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            className="chat-widget-settings-menu absolute right-0 top-full mt-2 w-48 rounded-2xl p-2 z-[120] md:hidden"
                          >
                          <div className="space-y-1">
                            <button onClick={loadHistory} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all">
                              <Clock size={14} /> Chat History
                            </button>
                            <button onClick={startNewChat} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all">
                              <RefreshCw size={14} /> New Session
                            </button>
                            <div className="h-px bg-white/10 my-2" />
                            <div className="px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Settings</div>
                            <button onClick={togglePlacement} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all">
                              <div className="flex items-center gap-3"><Move size={14} /> Placement</div>
                              <span className="text-[9px] text-[color:var(--shell-accent)] uppercase font-extrabold">{placement}</span>
                            </button>
                            <button onClick={toggleSize} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all">
                              <div className="flex items-center gap-3"><Maximize size={14} /> Interface</div>
                              <span className="text-[9px] text-[color:var(--shell-accent)] uppercase font-extrabold">{size}</span>
                            </button>
                            <button onClick={toggleLayout} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all">
                              <div className="flex items-center gap-3"><Layers size={14} /> Layout</div>
                              <span className="text-[9px] text-[color:var(--shell-accent)] uppercase font-extrabold">{layout}</span>
                            </button>
                            <button onClick={toggleMobileWidget} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-[color:var(--shell-accent)]/10 hover:text-[color:var(--shell-accent)] transition-all">
                              <div className="flex items-center gap-3"><Smartphone size={14} /> Mobile Widget</div>
                              <span className="text-[9px] text-[color:var(--shell-accent)] uppercase font-extrabold">{mobileWidgetEnabled ? "Enabled" : "Disabled"}</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  </div>
                </div>
              </div>
          </div>
          
          {/* Privacy Notice - Only visible during active note-taking/command modes */}
          <AnimatePresence>
            {(localInput.startsWith("/") || localInput.toLowerCase().includes("remember") || localInput.toLowerCase().includes("note")) && (
              <motion.div 
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 8 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-2 rounded-lg bg-blue-500/5 border border-blue-500/10 px-3 py-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                  <p className="text-[9px] text-slate-400 leading-tight">
                    <span className="font-bold text-blue-400/80 uppercase mr-1">Local-Only Data:</span>
                    Your chat history and notes are stored securely in your browser's IndexedDB. 
                    <button 
                      onClick={() => handleSend("clear chat")}
                      className="ml-2 text-white/50 hover:text-white underline decoration-white/20"
                    >
                      Reset
                    </button>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        {/* Crossfade between Settings and Chat Body */}
        <AnimatePresence mode="wait">
          {isMenuOpen ? (
            <motion.div
              key="settings-panel"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col flex-1 overflow-hidden"
            >
              {renderSettingsInline()}
            </motion.div>
          ) : (
            <motion.div
              key="chat-body"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-none"
            >
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6 py-4">
              <div className="relative">
                <div className="absolute inset-0 bg-[color:var(--shell-accent)]/20 blur-2xl rounded-full" />
                <Bot size={48} className="relative text-[color:var(--shell-accent)]" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-black text-white tracking-tight">Hi! I'm Sky.</h3>
                <div className="flex flex-col items-center gap-2">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500 font-bold">Your AI Assistant</p>
                  <div className="h-px w-12 bg-white/10" />
                  <p className="text-xs text-slate-400 max-w-[220px] leading-relaxed">
                    Ask me anything or <span className="text-white font-semibold underline decoration-[color:var(--shell-accent)]/50 underline-offset-4">search</span> for projects and articles using keywords.
                  </p>
                  <p className="text-[10px] text-slate-500 italic">
                    Try: "React", "PixiJS", "Next.js", "3D", "Performance"
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 w-full max-w-[240px] opacity-60">
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white/5 border border-white/10">
                  <MessageCircle size={14} className="text-[color:var(--shell-accent)]" />
                  <span className="text-[8px] uppercase tracking-tighter font-bold text-slate-500">Chat</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white/5 border border-white/10">
                  <Send size={14} className="text-[color:var(--shell-accent)]" />
                  <span className="text-[8px] uppercase tracking-tighter font-bold text-slate-500">Search</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white/5 border border-white/10">
                  <Bot size={14} className="text-[color:var(--shell-accent)]" />
                  <span className="text-[8px] uppercase tracking-tighter font-bold text-slate-500">Solve</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-2 w-full">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    className="text-[10px] text-left px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all hover:scale-[1.02] text-slate-300 font-medium leading-tight h-full flex items-center"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={cn("flex flex-col", m.role === 'user' ? "items-end" : "items-start")}>
              <div className={cn(
                "inline-block rounded-2xl px-4 py-2.5 text-sm max-w-[85%] transition-all duration-300",
                m.role === 'user' 
                  ? "bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] rounded-tr-sm shadow-md" 
                  : "bg-white/10 text-slate-200 rounded-tl-sm border border-white/5"
              )}>
                {m.role === 'assistant' && m.content.includes("Quick Note") ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-300 bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/5">
                      <StickyNote size={14} className="text-[color:var(--shell-accent)] shrink-0" />
                      <span>Note Captured</span>
                    </div>
                    <div className="whitespace-pre-wrap leading-relaxed">{renderFormattedContent(m.content)}</div>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap leading-relaxed">{renderFormattedContent(m.content)}</div>
                )}
                
                {/* Image Attachments */}
                {m.attachments && m.attachments.map(id => (
                  <div key={id} className="mt-2 rounded-xl overflow-hidden border border-white/10 bg-black/20">
                    <AttachmentPreview id={id} />
                  </div>
                ))}

                {m.links && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.links.map((link: any, i: number) => {
                      const IconComponent = link.icon ? LinkIconMap[link.icon] : null;
                      return (
                        <a 
                          key={i} 
                          href={link.url}
                          onClick={(e) => handleLinkClick(e, link.url, link.label)}
                          className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/20 hover:scale-[1.02] active:scale-95 border border-white/10"
                        >
                          {IconComponent && <IconComponent size={12} className="text-[color:var(--shell-accent)] shrink-0" />}
                          {link.label}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start">
              <div className="flex space-x-1.5 bg-white/10 rounded-2xl px-4 py-3 rounded-tl-sm animate-pulse border border-white/5">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative border-t border-white/10 p-4">
          {localInput.startsWith("/") && (
            <div className="absolute bottom-full left-4 right-4 mb-2 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-2 duration-200 z-50">
              <div className="p-2 border-b border-white/10 bg-white/5">
                <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 px-2">Magic Commands</p>
              </div>
              <div className="max-h-48 overflow-y-auto p-1">
                {[
                  { cmd: "/light", label: "Switch to Light Mode", action: () => handleSend("switch to light mode") },
                  { cmd: "/dark", label: "Switch to Dark Mode", action: () => handleSend("switch to dark mode") },
                  { cmd: "/vibe fiesta", label: "Change vibe to Fiesta", action: () => handleSend("switch to fiesta theme") },
                  { cmd: "/vibe cosmos", label: "Change vibe to Cosmos", action: () => handleSend("switch to cosmos theme") },
                  { cmd: "/vibe neon", label: "Change vibe to Neon", action: () => handleSend("switch to neon theme") },
                  { cmd: "/fullscreen", label: "Toggle Fullscreen", action: () => handleSend("toggle fullscreen") },
                  { cmd: "/fullwidth", label: "Toggle Full Width Content", action: () => handleSend("toggle full width") },
                  { cmd: "/note", label: "Save a Quick Note", action: () => { setLocalInput("/note "); inputRef.current?.focus(); } },
                  { cmd: "/album", label: "Create Local Album", action: () => { setLocalInput("/album "); inputRef.current?.focus(); } },
                  { cmd: "/graph", label: "Open Graph View", action: () => handleSend("open graph view") },
                  { cmd: "/brief", label: "Draft Project Brief", action: () => { setLocalInput("/brief "); inputRef.current?.focus(); } },
                  { cmd: "/account", label: "View My Dashboard", action: () => handleSend("account") },
                  { cmd: "/clear", label: "Clear Chat History", action: () => handleSend("clear chat") },
                  { cmd: "/close", label: "Minimize Chatbot", action: () => handleSend("close chatbot") },
                ].filter(c => typeof c.cmd === 'string' && c.cmd.startsWith(localInput.toLowerCase())).map((c: any) => (
                  <button
                    key={c.cmd}
                    onClick={c.action}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <span className="font-mono text-[color:var(--shell-accent)] font-bold">{c.cmd}</span>
                    <span className="text-[10px] opacity-60 italic">{c.label}</span>
                  </button>
                ))}
                {[
                  { cmd: "/light", label: "Switch to Light Mode", action: () => handleSend("switch to light mode") },
                  { cmd: "/dark", label: "Switch to Dark Mode", action: () => handleSend("switch to dark mode") },
                  { cmd: "/vibe fiesta", label: "Change vibe to Fiesta", action: () => handleSend("switch to fiesta theme") },
                  { cmd: "/vibe cosmos", label: "Change vibe to Cosmos", action: () => handleSend("switch to cosmos theme") },
                  { cmd: "/vibe neon", label: "Change vibe to Neon", action: () => handleSend("switch to neon theme") },
                  { cmd: "/fullscreen", label: "Toggle Fullscreen", action: () => handleSend("toggle fullscreen") },
                  { cmd: "/fullwidth", label: "Toggle Full Width Content", action: () => handleSend("toggle full width") },
                  { cmd: "/note", label: "Save a Quick Note", action: () => { setLocalInput("/note "); inputRef.current?.focus(); } },
                  { cmd: "/album", label: "Create Local Album", action: () => { setLocalInput("/album "); inputRef.current?.focus(); } },
                  { cmd: "/graph", label: "Open Graph View", action: () => handleSend("open graph view") },
                  { cmd: "/brief", label: "Draft Project Brief", action: () => { setLocalInput("/brief "); inputRef.current?.focus(); } },
                  { cmd: "/account", label: "View My Dashboard", action: () => handleSend("account") },
                  { cmd: "/clear", label: "Clear Chat History", action: () => handleSend("clear chat") },
                  { cmd: "/close", label: "Minimize Chatbot", action: () => handleSend("close chatbot") },
                ].filter(c => c.cmd.startsWith(localInput.toLowerCase())).length === 0 && (
                  <p className="p-3 text-[10px] text-slate-500 italic text-center">No matching commands found...</p>
                )}
              </div>
            </div>
          )}

          {attachment && (
            <div className="absolute bottom-full left-4 mb-4 flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/90 p-2 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-200">
              <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-white/20">
                <img src={attachment.data} alt="preview" className="h-full w-full object-cover" />
                <button 
                  onClick={() => setAttachment(null)}
                  className="absolute top-0 right-0 p-0.5 bg-black/60 text-white hover:text-red-400"
                >
                  <X size={10} />
                </button>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-white max-w-[80px] truncate">{attachment.name}</span>
                <span className="text-[8px] text-slate-500 uppercase tracking-tighter">Ready to send</span>
              </div>
            </div>
          )}

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if ((!localInput.trim() && !attachment) || isLoading) return;
              handleSend(localInput);
              setLocalInput("");
            }} 
            className={cn("w-full transition-all duration-300", localInput.toLowerCase().startsWith("/note ") ? "flex flex-col gap-2" : "flex items-center gap-2")}
          >
            {localInput.toLowerCase().startsWith("/note ") ? (
              <div 
                className="w-full rounded-[2rem] border border-amber-500/20 bg-[#fefbe9] text-slate-800 shadow-2xl relative overflow-hidden transition-all duration-500 animate-in zoom-in-95"
                style={{
                  backgroundImage: 'linear-gradient(rgba(147, 197, 253, 0.25) 1px, transparent 1px)',
                  backgroundSize: '100% 2.25rem',
                  paddingTop: '2.5rem',
                  paddingBottom: '3.5rem'
                }}
              >
                {/* Note Header (Binding) */}
                <div className="absolute top-0 left-0 right-0 h-9 bg-amber-500/10 border-b border-amber-500/10 px-4 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-amber-900/60 font-mono">
                  <span className="flex items-center gap-1.5">
                    <StickyNote size={12} className="text-amber-600 animate-bounce" />
                    Quick Note Pad
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setLocalInput("")}
                    className="hover:text-red-500 transition-colors py-1 px-2.5 rounded-lg bg-amber-500/5 hover:bg-red-500/10"
                  >
                    Cancel
                  </button>
                </div>
                
                {/* Lined Margin & Rule Lines Area */}
                <div className="relative border-l border-red-400/40 ml-8 pl-4 pr-4">
                  <textarea
                    autoFocus
                    value={localInput.substring(6)}
                    onChange={(e) => {
                      setLocalInput("/note " + e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (localInput.trim() !== "/note") {
                          handleSend(localInput);
                          setLocalInput("");
                        }
                      }
                    }}
                    placeholder="Type your quick note here... (Enter to save)"
                    rows={4}
                    style={{
                      lineHeight: '2.25rem',
                      background: 'transparent',
                      resize: 'none'
                    }}
                    className="w-full text-slate-800 text-sm font-semibold outline-none border-none p-0 placeholder:text-slate-400 font-sans"
                  />
                </div>

                {/* Note Footer Action Bar */}
                <div className="absolute bottom-2 left-8 right-3 flex items-center justify-between">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                    {localInput.substring(6).length} characters
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadMD}
                      disabled={localInput.trim() === "/note"}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-[10px] uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 shadow-soft"
                      title="Download as Markdown (.md) file"
                    >
                      <Download size={10} />
                      Export MD
                    </button>
                    <button
                      type="submit"
                      disabled={localInput.trim() === "/note" || isLoading}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-black text-[10px] uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 shadow-md shadow-amber-500/20"
                    >
                      <Send size={10} />
                      Save Note
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative flex-1 group">
                <input
                  ref={inputRef}
                  value={localInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLocalInput(val);
                    const low = val.toLowerCase();
                    if (low.length >= 2) {
                      const match = possibleCommands.find(c => c.startsWith(low) || c.includes(low));
                      if (match && match !== low) {
                        if (match.startsWith(low)) {
                          setGhostText(match.substring(low.length));
                        } else {
                          setGhostText(` (Tab to: ${match})`);
                        }
                      } else {
                        setGhostText("");
                      }
                    } else {
                      setGhostText("");
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Tab' || e.key === 'ArrowRight') && ghostText) {
                      e.preventDefault();
                      const low = localInput.toLowerCase();
                      const match = possibleCommands.find(c => c.startsWith(low) || c.includes(low));
                      if (match) {
                        setLocalInput(match);
                      }
                      setGhostText("");
                    }
                  }}
                  placeholder="Ask Sky anything..."
                  style={{
                    color: 
                      localInput.toLowerCase() === "home" ? "var(--shell-accent)" :
                      localInput.toLowerCase().includes("project") ? "#a855f7" :
                      (localInput.toLowerCase().includes("blog") || localInput.toLowerCase().includes("article")) ? "#14b8a6" :
                      localInput.toLowerCase().includes("about") ? "#10b981" :
                      (localInput.toLowerCase().includes("store") || localInput.toLowerCase().includes("shop") || localInput.toLowerCase().includes("product")) ? "#f59e0b" :
                      currentMode === "light" ? "#0f172a" : "white"
                  }}
                  className="w-full rounded-full border border-white/10 bg-white/5 pl-10 pr-12 py-2.5 text-sm outline-none transition focus:border-[color:var(--shell-accent)] focus:bg-white/10 font-medium"
                />
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[color:var(--shell-accent)] transition-colors"
                >
                  <ImageIcon size={18} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                {ghostText && (
                  <div className="absolute left-10 top-1/2 -translate-y-1/2 pointer-events-none text-sm whitespace-pre">
                    <span className="text-transparent">{localInput}</span>
                    <span className="text-slate-500 opacity-60">{ghostText}</span>
                  </div>
                )}
                <button 
                  type="submit" 
                  disabled={(!localInput.trim() && !attachment) || isLoading}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] transition disabled:opacity-50 hover:scale-105 active:scale-95 shadow-lg z-10"
                >
                  <Send size={14} />
                </button>
              </div>
            )}
          </form>
        </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>

      {/* The Floating Button and Tooltip Container */}
      <div className="relative flex items-center group z-10">
        {/* Glow Aura (rendered behind the button) */}
        <div className={cn(
          "chat-widget-glow absolute rounded-full opacity-0 group-hover:opacity-25 transition-all duration-500 blur-xl pointer-events-none",
          isOpen 
            ? "h-10 w-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-105" 
            : "inset-0 -inset-2 scale-95 group-hover:scale-105",
          pathname === "/"
            ? "bg-gradient-to-r from-electric via-purple-500 to-amber-500"
            : "bg-[color:var(--shell-accent)]"
        )} />

        {/* Hover Tooltip Label (Minimalist below-planet look) */}
        {!isOpen && (
          <div className="absolute top-[92%] left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-2 group-hover:opacity-90 group-hover:translate-y-0 transition-all duration-500 ease-out flex items-center gap-1.5 z-50 whitespace-nowrap">
            <span className="h-1 w-1 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-[8px] font-semibold tracking-[0.22em] text-slate-500 dark:text-slate-400 uppercase">
              Ask Sky AI
            </span>
          </div>
        )}

        {/* The Toggle Button */}
        <button
          onClick={toggleChat}
          aria-label="Toggle chat"
          className="chat-widget-toggle relative h-16 w-16 sm:h-24 sm:w-24 bg-transparent border-none shadow-none z-10 overflow-visible cursor-pointer flex items-center justify-center"
        >
          {/* Shimmer Sweep Effect (only active in standard button state) */}
          {isOpen && (
            <div className="absolute h-10 w-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden pointer-events-none">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none z-20" />
            </div>
          )}
          
          {/* Closed State Saturn Planet (Persistently mounted to keep WebGL Canvas bounds fully intact) */}
          <motion.div
            initial={false}
            animate={{ 
              opacity: isOpen ? 0 : 1, 
              scale: isOpen ? 0.3 : 1 
            }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none"
          >
            <div className="chat-icon-wiggle w-full h-full flex items-center justify-center overflow-visible">
              <SaturnCanvas />
            </div>
          </motion.div>

          {/* Open State Close Button */}
          <motion.div
            initial={false}
            animate={{ 
              opacity: isOpen ? 1 : 0, 
              scale: isOpen ? 1 : 0.3,
              rotate: isOpen ? 0 : -90
            }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
          >
            <div className="h-10 w-10 rounded-full shadow-2xl flex items-center justify-center bg-[color:var(--shell-accent)] text-[color:var(--shell-accent-contrast)] shadow-glow">
              <X size={20} strokeWidth={2.2} />
            </div>
          </motion.div>
        </button>
      </div>
    </div>
  );
}

function AttachmentPreview({ id }: { id: string }) {
  const [data, setData] = useState<string | null>(null);

  useEffect(() => {
    skyDB.getAttachment(id).then(att => {
      if (att && typeof att.data === 'string') {
        setData(att.data);
      }
    });
  }, [id]);

  if (!data) return <div className="h-32 w-full animate-pulse bg-white/5" />;

  return (
    <img 
      src={data} 
      alt="attachment" 
      className="max-h-48 w-full object-contain cursor-pointer hover:scale-[1.02] transition-transform" 
      onClick={() => window.open(data, '_blank')}
    />
  );
}
