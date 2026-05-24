'use client'

import { useState, useEffect } from 'react'
import { Monitor, HardDrive, SlidersHorizontal, Trash2, Camera, User as UserIcon } from 'lucide-react'
import { skyDB } from '@/lib/idb'

export function GuestProfileClient() {
  const [displayName, setDisplayName] = useState('')
  const [theme, setTheme] = useState('dark')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [message, setMessage] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function loadSettings() {
      const settings = await skyDB.getAllSettings()
      setDisplayName(settings['guest-name'] || '')
      setTheme(settings['theme-mode'] || 'dark')
      setAvatarUrl(settings['guest-avatar'] || '')
      setLoaded(true)
    }
    loadSettings()
  }, [])

  async function save() {
    await skyDB.saveSetting('guest-name', displayName)
    await skyDB.saveSetting('theme-mode', theme)
    await skyDB.saveSetting('guest-avatar', avatarUrl)
    setMessage('Saved to IndexedDB.')
    setTimeout(() => setMessage(''), 2000)
  }

  async function wipeData() {
    if (!window.confirm("Are you sure you want to completely wipe all your local data? This includes all notes, todos, bookmarks, and settings. This cannot be undone.")) return;
    
    // Wipe IDB by clearing stores or deleting the DB
    const req = window.indexedDB.deleteDatabase("SkyDatabase");
    req.onsuccess = () => {
      localStorage.removeItem("sky_local_user");
      localStorage.removeItem("sky_guest_session");
      window.location.href = "/login";
    };
    req.onerror = () => {
      alert("Failed to delete local data. Please clear your browser site data manually.");
    };
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX_SIZE = 200
        
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width
            width = MAX_SIZE
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height
            height = MAX_SIZE
          }
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height)
          const base64String = canvas.toDataURL('image/jpeg', 0.8)
          setAvatarUrl(base64String)
        }
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  if (!loaded) {
    return (
      <div className="w-full animate-pulse h-80 bg-white/[0.02] rounded-2xl" />
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
          <SlidersHorizontal size={24} className="text-blue-500" /> Account Settings
        </h2>
        <span className="text-xs text-slate-500 font-bold uppercase tracking-widest hidden sm:inline">Local Preferences</span>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="relative group cursor-pointer">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleAvatarChange} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              title="Upload profile picture"
            />
            <div className="h-24 w-24 rounded-full border-4 border-white/10 bg-black/40 overflow-hidden grid place-items-center relative transition-all group-hover:border-blue-500">
              {avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <UserIcon size={32} className="text-slate-500" />
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity grid place-items-center">
                <Camera size={20} className="text-white" />
              </div>
            </div>
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Profile Picture</p>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Display Name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Guest"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder-slate-600 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric transition-colors"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <Monitor size={14} /> Theme Mode
          </label>
          <div className="flex gap-3">
            {['dark', 'light', 'system'].map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-bold capitalize transition-colors ${
                  theme === t
                    ? 'border-electric bg-electric/10 text-white'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/20 p-4 flex items-start gap-3">
          <HardDrive size={18} className="text-slate-500 mt-0.5 shrink-0" />
          <p className="text-xs text-slate-500 leading-relaxed">
            All data is stored in your browser&apos;s IndexedDB via SkyDB. To enable cloud sync, profiles, and bookmarks, configure Supabase in your environment variables.
          </p>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between border-t border-white/5 gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button
              onClick={save}
              className="rounded-xl bg-electric text-black px-6 py-3 font-bold hover:bg-electric/80 transition-colors shadow-[0_0_20px_rgba(53,215,255,0.3)] w-full sm:w-auto"
            >
              Save Locally
            </button>

            {message && (
              <span className="text-sm font-bold text-green-400">{message}</span>
            )}
          </div>

          <button
            onClick={wipeData}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-3 text-xs font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-colors w-full sm:w-auto"
          >
            <Trash2 size={16} />
            Wipe Data
          </button>
        </div>
      </div>
    </div>
  )
}
