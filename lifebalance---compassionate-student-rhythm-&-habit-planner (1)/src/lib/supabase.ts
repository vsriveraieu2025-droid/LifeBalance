import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

// Vite exposes env vars prefixed with VITE_ on import.meta.env
const envSupabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const envSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Also support a localStorage override so you can test or input credentials directly inside the app settings if desired
const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('lifebalance_supabase_url') || '' : '';
const storedAnonKey = typeof window !== 'undefined' ? localStorage.getItem('lifebalance_supabase_anon_key') || '' : '';

export const SUPABASE_URL = (envSupabaseUrl && envSupabaseUrl !== 'https://your-project-id.supabase.co')
  ? envSupabaseUrl
  : storedUrl;

export const SUPABASE_ANON_KEY = (envSupabaseAnonKey && envSupabaseAnonKey !== 'your-anon-publishable-key')
  ? envSupabaseAnonKey
  : storedAnonKey;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  SUPABASE_URL.startsWith('https://') &&
  SUPABASE_ANON_KEY.length > 20
);

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
  }
}

export const supabase = client;

export interface AuthState {
  user: User | null;
  loading: boolean;
  configured: boolean;
}
