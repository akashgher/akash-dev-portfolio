import { skyDB } from './idb';
import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Pushes a single change (save or delete) to the Cloud Database.
 * This runs in the background.
 */
export async function pushToCloud(
  supabase: SupabaseClient, 
  userId: string, 
  storeName: string, 
  action: 'save' | 'delete', 
  payload: any
) {
  if (!userId) return;

  // We only sync specific stores to the cloud.
  const syncableStores = ['notes', 'todos', 'favorites', 'saved_posts', 'cart'];
  if (!syncableStores.includes(storeName)) return;

  try {
    if (action === 'save') {
      const itemId = payload.id || payload.slug; // Fallback to slug for some items
      if (!itemId) return;

      await supabase.from('user_workspace_data').upsert({
        user_id: userId,
        store_name: storeName,
        item_id: String(itemId),
        data: payload,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id, store_name, item_id'
      });
    } else if (action === 'delete') {
      const itemId = payload.id;
      if (!itemId) return;

      await supabase
        .from('user_workspace_data')
        .delete()
        .match({ 
          user_id: userId, 
          store_name: storeName, 
          item_id: String(itemId) 
        });
    }
  } catch (error) {
    console.error(`[CloudSync] Failed to push ${action} for ${storeName} to cloud:`, error);
  }
}

/**
 * Pulls all data from the Cloud Database and injects it into IndexedDB.
 * This should run once on dashboard load.
 */
export async function pullFromCloud(supabase: SupabaseClient, userId: string) {
  if (!userId) return;
  if (typeof window === 'undefined') return;

  try {
    // 1. Fetch all cloud data for this user
    const { data: cloudItems, error } = await supabase
      .from('user_workspace_data')
      .select('store_name, item_id, data')
      .eq('user_id', userId);

    if (error || !cloudItems) {
      console.error("[CloudSync] Failed to pull from cloud:", error);
      return;
    }

    // 2. Set a flag so our sky-db-update listener doesn't immediately push this back to the cloud
    (window as any)._sky_is_syncing_from_cloud = true;

    // 3. Inject each item into IndexedDB based on store_name
    for (const item of cloudItems) {
      const storeName = item.store_name;
      const data = item.data;

      // We use the existing skyDB methods to save. 
      // Because we set the syncing flag above, AccountClient won't bounce these back to Supabase.
      try {
        if (storeName === 'notes') await skyDB.saveNote(data);
        else if (storeName === 'todos') await skyDB.saveTodo(data);
        else if (storeName === 'favorites') await skyDB.saveFavorite(data);
        else if (storeName === 'saved_posts') await skyDB.savePost(data);
        else if (storeName === 'cart') await skyDB.addToCart(data);
      } catch (err) {
        console.error(`[CloudSync] Failed to inject ${storeName} item into IDB:`, err);
      }
    }

    // 4. Force a UI refresh now that sync is complete
    window.dispatchEvent(new CustomEvent("sky-db-update", { detail: { store: "all" } }));

  } catch (error) {
    console.error("[CloudSync] Unexpected error pulling from cloud:", error);
  } finally {
    // Re-enable syncing to cloud for user actions
    setTimeout(() => {
      (window as any)._sky_is_syncing_from_cloud = false;
    }, 500);
  }
}
