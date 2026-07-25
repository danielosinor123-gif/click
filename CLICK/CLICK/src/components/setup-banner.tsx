import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/brand';
import { getSupabaseConfigError } from '@/lib/config';

export function SetupBanner() {
  const configError = getSupabaseConfigError();

  return (
    <View style={styles.banner}>
      <Text style={styles.title}>Setup required</Text>
      <Text style={styles.body}>
        {configError ??
          'Create `CLICK/CLICK/.env` with EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY from your Supabase project (Settings → API). Ensure the project is active (not paused), run supabase/migrations/apply_pending_migrations.sql in the SQL Editor, then restart with `npx expo start -c`.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: Brand.yellow,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.black,
  },
  body: {
    fontSize: 13,
    lineHeight: 18,
    color: '#374151',
  },
});
