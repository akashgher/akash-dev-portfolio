'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { LogOut, User } from 'lucide-react'

export function AuthButton({ user }: { user: any }) {
  const supabase = createClient()
  const router = useRouter()

  const handleSignOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    router.refresh()
  }

  if (!supabase) {
    return null // Hide login button in local fallback mode
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/account')}
          className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 transition"
        >
          <User size={16} />
          Dashboard
        </button>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-transparent px-4 py-2 text-sm font-bold text-slate-300 hover:text-white hover:border-white/30 transition"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => router.push('/login')}
      className="rounded-full bg-white px-5 py-2 text-sm font-black text-black hover:bg-slate-200 transition"
    >
      Sign In
    </button>
  )
}
