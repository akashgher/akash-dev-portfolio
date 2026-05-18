"use client";

import { useState, useEffect } from "react";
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
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export function AccountClient() {
  const [data, setData] = useState<any>({
    notes: [],
    ideas: [],
    todos: [],
    favorites: [],
    savedPosts: [],
    cart: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "notes" | "ideas" | "todos">("overview");
  
  const { data: session } = useSession();
  const router = useRouter();
  const [localUser, setLocalUser] = useState<{ username: string; name: string } | null>(null);

  // Edit States
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  // Modal States
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isTodoModalOpen, setIsTodoModalOpen] = useState(false);
  const [newNoteValue, setNewNoteValue] = useState("");
  const [newTodoValue, setNewTodoValue] = useState("");

  const loadLocalData = async () => {
    if (typeof window !== "undefined" && (window as any)._sky_loading_db) return;
    if (typeof window !== "undefined") (window as any)._sky_loading_db = true;

    try {
      const [notes, ideas, todos, favorites, savedPosts, cart] = await Promise.all([
        skyDB.getAllNotes(),
        skyDB.getAllIdeas(),
        skyDB.getAllTodos(),
        skyDB.getAllFavorites(),
        skyDB.getAllSavedPosts(),
        skyDB.getCart()
      ]);
      
      setData({ notes, ideas, todos, favorites, savedPosts, cart });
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

    const handleDBUpdate = (e: Event) => {
      loadLocalData();
    };

    window.addEventListener("sky-db-update", handleDBUpdate);
    return () => window.removeEventListener("sky-db-update", handleDBUpdate);
  }, []);

  const handleLogout = async () => {
    if (session) {
      await signOut({ callbackUrl: "/login" });
    } else {
      localStorage.removeItem("sky_local_user");
      localStorage.removeItem("sky_guest_session");
      router.push("/login");
    }
  };

  const getDisplayName = () => {
    if (session?.user?.name) return session.user.name;
    if (localUser?.name) return localUser.name;
    return "Guest";
  };

  // --- Actions ---
  const handleDelete = async (store: "notes" | "ideas" | "todos", id: string) => {
    if (store === "notes") await skyDB.deleteNote(id);
    if (store === "ideas") await skyDB.deleteIdea(id);
    if (store === "todos") await skyDB.deleteTodo(id);
  };

  const handleToggleTodo = async (todo: ToDoItem) => {
    await skyDB.saveTodo({ ...todo, completed: !todo.completed });
  };

  const startEdit = (id: string, value: string) => {
    setEditingId(id);
    setEditValue(value);
  };

  const saveEdit = async (store: "notes" | "ideas" | "todos", item: any) => {
    if (store === "notes") await skyDB.saveNote({ ...item, content: editValue });
    if (store === "todos") await skyDB.saveTodo({ ...item, text: editValue });
    if (store === "ideas") await skyDB.saveIdea({ ...item, title: editValue }); // Simplifying idea edit to title for now
    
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
        timestamp: Date.now()
      });
      setIsNoteModalOpen(false);
      setNewNoteValue("");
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

  return (
    <div className="space-y-12">
      {/* Local Profile Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center gap-8 p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl"
      >
        <div className="relative">
          <div className="h-32 w-32 rounded-full bg-slate-800 grid place-items-center border-4 border-[color:var(--shell-accent)] shadow-glow overflow-hidden">
            <User size={64} className="text-slate-500" />
          </div>
        </div>
        
        <div className="flex-1 text-center md:text-left space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tight">
            {getDisplayName()} <span className="text-[color:var(--shell-accent)]">Dashboard</span>
          </h1>
          <p className="text-slate-300 font-medium max-w-md text-pretty">
            {session ? (
              <>Welcome back! You are logged in via secure cloud authentication. All administrative dashboard and profile features are available.</>
            ) : localUser ? (
              <>Welcome back, {localUser.name}! You are using a local account. All your workspace data is stored securely in your browser's IndexedDB.</>
            ) : (
              <>Welcome back! You are in local mode. All your workspace data is stored securely in your browser's IndexedDB.</>
            )}
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-4">
            <div className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border",
              session 
                ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                : localUser 
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
            )}>
              <div className={cn(
                "h-1.5 w-1.5 rounded-full animate-pulse",
                session ? "bg-blue-500" : localUser ? "bg-emerald-500" : "bg-amber-500"
              )} />
              {session ? "Cloud Connected" : localUser ? "Local Account Active" : "Guest Mode Active"}
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all duration-300 text-[10px] font-bold uppercase tracking-widest shadow-soft hover:shadow-glow"
            >
              <LogOut size={12} />
              {session ? "Sign Out" : localUser ? "Log Out" : "Exit Guest Mode"}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-white/5 border border-white/10 w-fit mx-auto md:mx-0">
        {["overview", "notes", "ideas", "todos"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === tab 
                ? "bg-white text-black shadow-glow" 
                : "text-slate-500 hover:text-white"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "overview" && (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-12"
          >
            {/* Quick Actions */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Quick Creation</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <button onClick={addNewNote} className="flex flex-col items-center justify-center gap-3 p-5 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all group">
                  <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform"><Plus size={18} /></div>
                  <span className="text-[11px] font-bold text-slate-300">New Note</span>
                </button>
                <button onClick={addNewTodo} className="flex flex-col items-center justify-center gap-3 p-5 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all group">
                  <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform"><Check size={18} /></div>
                  <span className="text-[11px] font-bold text-slate-300">New Task</span>
                </button>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Recent Notes */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between px-2">
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                    <StickyNote size={24} className="text-emerald-400" /> Recent Notes
                  </h2>
                  <button onClick={() => setActiveTab("notes")} className="text-[10px] font-bold uppercase tracking-widest text-[color:var(--shell-accent)] hover:underline">View All</button>
                </div>
                <div className="grid gap-4">
                  {data.notes.slice(0, 3).map((note: QuickNote) => (
                    <div key={note.id} className="group p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all relative">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-2 flex-1">
                          {editingId === note.id ? (
                            <textarea 
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-full bg-black/40 border border-white/20 rounded-xl p-3 text-sm text-white focus:outline-none"
                              rows={3}
                            />
                          ) : (
                            <p className="text-slate-300 text-sm leading-relaxed">{note.content}</p>
                          )}
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                            <Clock size={12} /> {new Date(note.timestamp).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {editingId === note.id ? (
                            <button onClick={() => saveEdit("notes", note)} className="p-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"><Save size={14} /></button>
                          ) : (
                            <button onClick={() => startEdit(note.id, note.content)} className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"><Edit3 size={14} /></button>
                          )}
                          <button onClick={() => handleDelete("notes", note.id)} className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {data.notes.length === 0 && <div className="p-12 rounded-3xl border border-dashed border-white/10 text-center text-slate-500 italic text-sm">No notes yet. Click "New Note" to start.</div>}
                </div>
              </div>

              {/* Todo Mini List */}
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                    <CheckCircle2 size={24} className="text-blue-400" /> Focus List
                  </h2>
                </div>
                <div className="space-y-3 p-6 rounded-[2.5rem] bg-white/5 border border-white/10">
                  {data.todos.map((todo: ToDoItem) => (
                    <div key={todo.id} className="flex items-center gap-4 p-3 rounded-2xl bg-white/[0.03] hover:bg-white/5 transition-colors group">
                      <button onClick={() => handleToggleTodo(todo)} className={cn("shrink-0 transition-colors", todo.completed ? "text-emerald-500" : "text-slate-600 hover:text-slate-400")}>
                        {todo.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                      <span className={cn("flex-1 text-sm font-medium transition-all", todo.completed ? "text-slate-600 line-through" : "text-slate-200")}>{todo.text}</span>
                      <button onClick={() => handleDelete("todos", todo.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-600 hover:text-red-400 transition-all"><X size={14} /></button>
                    </div>
                  ))}
                  <button onClick={addNewTodo} className="w-full py-3 mt-4 rounded-2xl border border-dashed border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:border-white/20 transition-all">
                    + Add Task
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* Notes Full View */}
        {activeTab === "notes" && (
          <motion.div key="notes" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {data.notes.map((note: QuickNote) => (
                <div key={note.id} className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all relative group flex flex-col justify-between min-h-[180px]">
                   <div className="space-y-4">
                     <div className="flex items-center justify-between">
                       <StickyNote size={18} className="text-emerald-500" />
                       <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete("notes", note.id)} className="p-1.5 text-slate-600 hover:text-red-400"><Trash2 size={14} /></button>
                       </div>
                     </div>
                     <p className="text-slate-300 text-sm leading-relaxed">{note.content}</p>
                   </div>
                   <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-4">
                      {new Date(note.timestamp).toLocaleDateString()}
                   </div>
                </div>
             ))}
             <button onClick={addNewNote} className="p-6 rounded-3xl border-2 border-dashed border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all group grid place-items-center min-h-[180px]">
                <div className="flex flex-col items-center gap-3 text-slate-500 group-hover:text-white transition-colors">
                   <Plus size={32} />
                   <span className="text-xs font-black uppercase tracking-widest">Add New Note</span>
                </div>
             </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 hover:opacity-100 transition-opacity">
           <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
             <div className="space-y-1">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Marketplace</p>
               <h4 className="text-xl font-bold text-white">{data.cart.length} Items in Cart</h4>
             </div>
             <ShoppingCart size={24} className="text-[color:var(--shell-accent)]" />
           </div>
           <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
             <div className="space-y-1">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Favorites</p>
               <h4 className="text-xl font-bold text-white">{data.favorites.length} Liked Items</h4>
             </div>
             <Heart size={24} className="text-rose-500" />
           </div>
           <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="space-y-1">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Reading List</p>
               <h4 className="text-xl font-bold text-white">{data.savedPosts.length} Saved Posts</h4>
             </div>
             <Bookmark size={24} className="text-amber-500" />
            </div>
       </div>

      {/* Custom Note Creation Modal */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <div className="fixed inset-0 z-[150] grid place-items-center p-6">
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
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                  <StickyNote className="text-emerald-400" size={20} /> Create New Note
                </h3>
                <button onClick={() => setIsNoteModalOpen(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>
              
              <textarea
                value={newNoteValue}
                onChange={(e) => setNewNoteValue(e.target.value)}
                placeholder="Type your quick note here..."
                rows={4}
                className="w-full bg-black/40 border border-white/10 focus:border-[color:var(--shell-accent)] rounded-2xl p-4 text-sm text-white focus:outline-none placeholder-slate-500 transition-colors"
                autoFocus
              />
              
              <div className="flex justify-end gap-3">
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
          <div className="fixed inset-0 z-[150] grid place-items-center p-6">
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

    </div>
  );
}
