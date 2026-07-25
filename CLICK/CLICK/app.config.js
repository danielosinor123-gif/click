const path = require('path');
const { load } = require('@expo/env');

load(path.resolve(__dirname));

function getProjectRefFromAnonKey(key) {
  if (!key) return null;

  const parts = key.split('.');
  if (parts.length < 2) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(
        parts[1].replace(/-/g, '+').replace(/_/g, '/'),
        'base64'
      ).toString('utf8')
    );
    return payload.ref ?? null;
  } catch {
    return null;
  }
}

const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
const projectRef = getProjectRefFromAnonKey(anonKey);
const supabaseUrl = projectRef
  ? `https://${projectRef}.supabase.co`
  : (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '');

const appJson = require('./app.json');

module.exports = {
  expo: {
    ...appJson.expo,
    extra: {
      supabaseUrl,
      supabaseAnonKey: anonKey,
    },
  },
};
