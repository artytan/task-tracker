import "server-only";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

function bucket() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client.storage.from(process.env.SUPABASE_BUCKET ?? "uploads");
}

export async function saveFile(data: Buffer, ext: string) {
  const key = `${randomUUID()}.${ext}`;
  const { error } = await bucket().upload(key, data, {
    contentType: "application/octet-stream",
    upsert: false,
  });
  if (error) throw new Error(`Storage upload failed: ${error.message}`);
  return key;
}

export async function readStoredFile(key: string) {
  const { data, error } = await bucket().download(key);
  if (error || !data) throw new Error(`Storage download failed: ${error?.message}`);
  return Buffer.from(await data.arrayBuffer());
}

export async function deleteStoredFile(key: string) {
  await bucket().remove([key]).catch(() => undefined);
}
