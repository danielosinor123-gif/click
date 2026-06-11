import Constants from 'expo-constants';

type SupabaseExtra = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
};

function getExtra(): SupabaseExtra {
  return (Constants.expoConfig?.extra ?? {}) as SupabaseExtra;
}

export function getSupabaseUrl(): string {
  return (
    process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ||
    getExtra().supabaseUrl?.trim() ||
    ''
  );
}

export function getSupabaseAnonKey(): string {
  return (
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    getExtra().supabaseAnonKey?.trim() ||
    ''
  );
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!url || !key) return false;
  if (url.includes('your-project') || key.includes('your-anon-key')) return false;

  return true;
}
