import { createClient } from "@supabase/supabase-js";

let client;

/**
 * Returns the (lazily created) Supabase client.
 * It is created on first use, not at import time, because the environment
 * variables are loaded by `envLoader` after the modules have been imported.
 */
export const getSupabase = () => {
  if (!client) {
    const url = process.env.SUPABASE_PROJECT_URL;
    const key = process.env.SUPABASE_KEY;
    if (!url || !key) {
      throw new Error(
        "SUPABASE_PROJECT_URL and SUPABASE_KEY must be set in the environment.",
      );
    }
    client = createClient(url, key);
  }
  return client;
};
