'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { skyDB } from '@/lib/idb'

export function useSyncedSettings<T>(key: string, initialValue: T) {
  const supabase = createClient()

  // 1. Initialize with default (will hydrate from IDB on mount)
  const [value, setValue] = useState<T>(initialValue)

  // 2. Hydrate from IndexedDB first, then optionally from Supabase
  useEffect(() => {
    async function hydrate() {
      // Always try IndexedDB first (fastest, works offline)
      const localValue = await skyDB.getSetting(key)
      if (localValue !== null) {
        setValue(localValue)
      }

      // If Supabase is active, sync down from cloud
      if (!supabase) return

      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session?.user) return

        const { data, error } = await supabase
          .from('user_settings')
          .select('settings')
          .eq('user_id', session.user.id)
          .single()

        if (!error && data?.settings && typeof data.settings === 'object' && key in data.settings) {
          const remoteValue = (data.settings as any)[key]
          setValue(remoteValue)
          await skyDB.saveSetting(key, remoteValue) // Update local IDB with cloud value
        }
      } catch {
        // Supabase not reachable — stay with IDB value
      }
    }

    hydrate()
  }, []) // run once on mount

  // 3. Update both IDB and remote when changed
  const setSyncedValue = async (newValue: T | ((val: T) => T)) => {
    const nextValue = newValue instanceof Function ? newValue(value) : newValue
    
    // Optimistic local update
    setValue(nextValue)
    await skyDB.saveSetting(key, nextValue) // Persist to IndexedDB

    // Background sync to Supabase
    if (!supabase) return
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        // First get the existing settings so we can merge
        const { data: existingData } = await supabase
          .from('user_settings')
          .select('settings')
          .eq('user_id', session.user.id)
          .single()

        const newSettings = {
          ...(existingData?.settings || {}),
          [key]: nextValue
        }

        await supabase
          .from('user_settings')
          .upsert({ 
            user_id: session.user.id, 
            settings: newSettings,
            updated_at: new Date().toISOString()
          })
      }
    } catch {
      // Supabase not reachable — IDB already has the value
    }
  }

  return [value, setSyncedValue] as const
}
