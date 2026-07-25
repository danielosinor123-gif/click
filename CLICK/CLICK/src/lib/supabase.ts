import { Platform } from 'react-native';

if (Platform.OS !== 'web') {
  require('react-native-url-polyfill/auto');
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import {
  getSupabaseAnonKey,
  getSupabaseConfigError,
  getSupabaseUrl,
} from '@/lib/config';

const storageAdapter: {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
} = Platform.OS === 'web'
  ? {
      getItem: async (key) => localStorage.getItem(key),
      setItem: async (key, value) => { localStorage.setItem(key, value); },
      removeItem: async (key) => { localStorage.removeItem(key); },
    }
  : AsyncStorage;

let supabaseClient: SupabaseClient | null = null;
let cachedSupabaseUrl = '';

export function getSupabase(): SupabaseClient {
  const configError = getSupabaseConfigError();

  if (configError) {
    throw new Error(`${configError} Restart Expo after updating .env (npx expo start -c).`);
  }

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!supabaseClient || cachedSupabaseUrl !== url) {
    supabaseClient = createClient(url, key, {
      auth: {
        storage: storageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    });
    cachedSupabaseUrl = url;
  }

  return supabaseClient;
}

export async function clearSupabaseSession(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith('supabase.auth.'));
      keys.forEach((k) => localStorage.removeItem(k));
      return;
    }

    const keys = await AsyncStorage.getAllKeys();
    const authKeys = keys.filter((k: string) => k.startsWith('supabase.auth.'));
    if (authKeys.length > 0) {
      await Promise.all(authKeys.map((k: string) => AsyncStorage.removeItem(k)));
    }
  } catch {
    // Storage unavailable — nothing to clear
  }
}
