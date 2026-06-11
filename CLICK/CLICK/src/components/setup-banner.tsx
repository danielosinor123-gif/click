import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/brand';

export function SetupBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.title}>Supabase not configured</Text>
      <Text style={styles.body}>
        Create `CLICK/CLICK/.env` with EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
        from your Supabase project (Settings → API). Run the SQL in
        `supabase/migrations/001_initial_schema.sql`, then restart with `npx expo start -c`.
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
