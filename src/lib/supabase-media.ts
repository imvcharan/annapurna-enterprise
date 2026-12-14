import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const bucketName = "site-media";
let client: SupabaseClient | undefined;

function getClient() {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured for media storage.",
    );
  }

  if (!client) {
    client = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return client;
}

export function getSupabaseMediaBucket() {
  return getClient().storage.from(bucketName);
}

export function getSupabaseMediaPublicUrl(filename: string) {
  return getSupabaseMediaBucket().getPublicUrl(filename).data.publicUrl;
}
