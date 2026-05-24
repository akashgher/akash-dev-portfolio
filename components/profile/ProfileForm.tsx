'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Globe, Briefcase, FileText, Monitor, SlidersHorizontal, Trash2, Camera, User as UserIcon } from 'lucide-react'
import { useSyncedSettings } from '@/hooks/useSyncedSettings'
import { useRouter } from 'next/navigation'

type Profile = {
  id: string
  username: string | null
  full_name: string | null
  headline: string | null
  bio: string | null
  website: string | null
  avatar_url?: string | null
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const supabase = createClient()
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [message, setMessage] = useState('')

  const [themeMode, setThemeMode] = useSyncedSettings('theme-mode', 'dark')

  const [form, setForm] = useState({
    username: profile?.username ?? '',
    full_name: profile?.full_name ?? '',
    headline: profile?.headline ?? '',
    bio: profile?.bio ?? '',
    website: profile?.website ?? '',
    avatar_url: profile?.avatar_url ?? null,
  })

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
          setForm(prev => ({ ...prev, avatar_url: base64String }))
        }
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  async function saveProfile() {
    setIsSaving(true)
    setMessage('')
    
    const { error } = await supabase
      .from('profiles')
      .update({
        ...form,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id)

    setIsSaving(false)

    if (error) {
      console.error(error)
      setMessage('Error saving profile: ' + error.message)
      return
    }

    setMessage('Profile saved successfully.')
  }

  async function deleteAccount() {
    if (!window.confirm("Are you sure you want to permanently delete your account and all workspace data? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    
    // Delete profile data (this will cascade or we can explicitly delete workspace data)
    await supabase.from('profiles').delete().eq('id', profile.id);
    await supabase.from('user_workspace_data').delete().eq('user_id', profile.id);
    
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
          <SlidersHorizontal size={24} className="text-blue-500" /> Account Settings
        </h2>
        <span className="text-xs text-slate-500 font-bold uppercase tracking-widest hidden sm:inline">Profile Preferences</span>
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
              {form.avatar_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={form.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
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
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <Monitor size={14} /> Theme Mode
          </label>
          <div className="flex gap-3">
            {['dark', 'light', 'system'].map((t) => (
              <button
                key={t}
                onClick={() => setThemeMode(t)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-bold capitalize transition-colors ${
                  themeMode === t
                    ? 'border-electric bg-electric/10 text-white'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Full Name</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="John Doe"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder-slate-600 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Username</label>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="@johndoe"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder-slate-600 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <Briefcase size={14} /> Headline
          </label>
          <input
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            placeholder="Creative Developer"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder-slate-600 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric transition-colors"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <Globe size={14} /> Website
          </label>
          <input
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            placeholder="https://example.com"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder-slate-600 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric transition-colors"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            <FileText size={14} /> Bio
          </label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell us about yourself..."
            rows={4}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder-slate-600 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric transition-colors resize-none"
          />
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between border-t border-white/5 gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button 
              onClick={saveProfile}
              disabled={isSaving || isDeleting}
              className="rounded-xl bg-electric text-black px-6 py-3 font-bold hover:bg-electric/80 transition-colors disabled:opacity-50 shadow-[0_0_20px_rgba(53,215,255,0.3)] w-full sm:w-auto"
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>

            {message && (
              <span className={`text-sm font-bold ${message.includes('Error') ? 'text-red-400' : 'text-green-400'}`}>
                {message}
              </span>
            )}
          </div>

          <button 
            onClick={deleteAccount}
            disabled={isSaving || isDeleting}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-3 text-xs font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50 w-full sm:w-auto"
          >
            <Trash2 size={16} />
            {isDeleting ? 'Deleting...' : 'Delete Account'}
          </button>
        </div>
      </div>
    </div>
  )
}
