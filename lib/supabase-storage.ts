import { createClient } from "./supabase/server";

export async function getUploadUrl(key: string, contentType: string) {
  const supabase = await createClient();
  if (!supabase) return "";

  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || "store-assets";

  // createSignedUploadUrl is used to generate a URL to upload a file directly
  const { data, error } = await supabase.storage
    .from(bucketName)
    .createSignedUploadUrl(key);

  if (error) {
    console.error("Error creating signed upload URL:", error);
    return "";
  }
  return data?.signedUrl || "";
}

export async function getDownloadUrl(key: string) {
  const supabase = await createClient();
  if (!supabase) return "";

  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || "store-assets";

  const { data, error } = await supabase.storage
    .from(bucketName)
    .createSignedUrl(key, 120); // 120 seconds expiry

  if (error) {
    console.error("Error creating signed download URL:", error);
    return "";
  }
  return data?.signedUrl || "";
}
