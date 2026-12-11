import { createClient } from '@supabase/supabase-js';

// Both values come from Supabase → Project Settings → API.
// The anon key is safe to ship in the browser: Row Level Security protects the data.
// NEVER put the service_role key or any AI API key in the frontend.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Captured before createClient(): supabase-js strips the auth hash from the URL on init.
export const openedFromRecoveryLink =
  typeof window !== 'undefined' && /type=recovery/.test(window.location.hash + window.location.search);

export const isSupabaseConfigured = Boolean(url && anonKey);

// null when not configured → the app falls back to demo mode (mock login).
export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null;
