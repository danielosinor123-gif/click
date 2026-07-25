import Constants from 'expo-constants';

type SupabaseExtra = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
};

function getExtra(): SupabaseExtra {
  const config =
    Constants.expoConfig ??
    (Constants as { manifest?: { extra?: SupabaseExtra } }).manifest ??
    {};

  return (config.extra ?? {}) as SupabaseExtra;
}

function decodeBase64(value: string): string | null {
  try {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let str = value.replace(/-/g, '+').replace(/_/g, '/');
    str = str.padEnd(str.length + ((4 - (str.length % 4)) % 4), '=');

    let output = '';
    for (let i = 0; i < str.length; i += 4) {
      const a = chars.indexOf(str[i]);
      const b = chars.indexOf(str[i + 1]);
      const c = chars.indexOf(str[i + 2]);
      const d = chars.indexOf(str[i + 3]);

      if (a < 0 || b < 0) return null;

      output += String.fromCharCode((a << 2) | (b >> 4));

      if (str[i + 2] !== '=' && c >= 0) {
        output += String.fromCharCode(((b & 15) << 4) | (c >> 2));
      }

      if (str[i + 3] !== '=' && d >= 0) {
        output += String.fromCharCode(((c & 3) << 6) | d);
      }
    }

    return output;
  } catch {
    return null;
  }
}

export function getProjectRefFromAnonKey(key: string): string | null {
  const parts = key.split('.');
  if (parts.length < 2) return null;

  const decoded = decodeBase64(parts[1]);
  if (!decoded) return null;

  try {
    const payload = JSON.parse(decoded) as { ref?: string };
    return payload.ref ?? null;
  } catch {
    return null;
  }
}

export function getSupabaseAnonKey(): string {
  return (
    getExtra().supabaseAnonKey?.trim() ||
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    ''
  );
}

export function getSupabaseUrl(): string {
  const explicitUrl =
    getExtra().supabaseUrl?.trim() ||
    process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ||
    '';

  if (explicitUrl) return explicitUrl;

  const key = getSupabaseAnonKey();
  const projectRef = getProjectRefFromAnonKey(key);

  if (projectRef) {
    return `https://${projectRef}.supabase.co`;
  }

  return '';
}

export function getSupabaseConfigError(): string | null {
  const key = getSupabaseAnonKey();

  if (!key || key.includes('your-anon-key')) {
    return 'Add EXPO_PUBLIC_SUPABASE_ANON_KEY to CLICK/CLICK/.env from Supabase → Settings → API.';
  }

  if (!getProjectRefFromAnonKey(key)) {
    return 'EXPO_PUBLIC_SUPABASE_ANON_KEY looks invalid. Copy the full anon public key from Supabase → Settings → API.';
  }

  const url = getSupabaseUrl();
  if (!url) {
    return 'Add EXPO_PUBLIC_SUPABASE_URL to CLICK/CLICK/.env from Supabase → Settings → API.';
  }

  return null;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigError() === null;
}

export function getSupabaseDebugInfo(): string {
  const extra = getExtra();
  const key = getSupabaseAnonKey();
  const ref = getProjectRefFromAnonKey(key);

  return [
    `url=${getSupabaseUrl()}`,
    `ref=${ref ?? 'none'}`,
    `keyLen=${key.length}`,
    `extraUrl=${extra.supabaseUrl ? 'yes' : 'no'}`,
    `extraKey=${extra.supabaseAnonKey ? 'yes' : 'no'}`,
    `envUrl=${process.env.EXPO_PUBLIC_SUPABASE_URL ? 'yes' : 'no'}`,
    `envKey=${process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? 'yes' : 'no'}`,
  ].join(' | ');
}
