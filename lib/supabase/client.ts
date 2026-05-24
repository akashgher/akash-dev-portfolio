import { createBrowserClient } from '@supabase/ssr'

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  return !!url && !!key && url !== 'your_supabase_project_url' && key !== 'your_supabase_anon_key' && url !== 'http://localhost:54321'
}

export function createClient() {
  if (!isSupabaseConfigured()) {
    return null as any // Return a dummy client or null
  }
  
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
