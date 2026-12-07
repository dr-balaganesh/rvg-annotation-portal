import { createBrowserClient } from "@supabase/ssr";

let client;
export function supabase() {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Supabase environment variables are missing. Add them in Vercel or .env.local.");
    client = createBrowserClient(url, key);
  }
  return client;
}