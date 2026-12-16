import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { secureStorage } from './secure-storage';

/**
 * Supabase client, created only when the project is configured.
 * The app is offline-first: every MVP feature works without a backend.
 * Cloud sync/auth features check `isSupabaseConfigured` and degrade gracefully.
 *
 * Only the *anon* key belongs in the app. Row Level Security (see
 * supabase/migrations) is what protects user data — never ship a service key.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY (see .env.example).',
    );
  }
  if (!client) {
    client = createClient(url!, anonKey!, {
      auth: {
        storage: secureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
