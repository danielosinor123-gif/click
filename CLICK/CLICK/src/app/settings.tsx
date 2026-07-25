import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Brand, Shadow } from '@/constants/brand';

const THEME_KEY = 'theme_preference';

export default function SettingsScreen() {
  const { user, profile, signOut } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((value) => {
      setDarkMode(value === 'dark');
      setLoading(false);
    });
  }, []);

  async function toggleDarkMode(value: boolean) {
    setDarkMode(value);
    await AsyncStorage.setItem(THEME_KEY, value ? 'dark' : 'light');
  }

  async function handleSignOut() {
    await signOut();
    router.replace('/(auth)/login');
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowLabel}>Dark mode</Text>
              <Text style={styles.rowHint}>Coming soon — saves your preference</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              disabled={loading}
              trackColor={{ false: Brand.border, true: Brand.yellow }}
              thumbColor={Platform.OS === 'ios' ? Brand.white : darkMode ? Brand.black : Brand.gray}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{profile?.email ?? user?.email}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{profile?.username ?? 'Not set'}</Text>
          </View>
        </View>
        <Button label="Sign out" onPress={handleSignOut} variant="ghost" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>About</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App</Text>
            <Text style={styles.infoValue}>Click v1.0.0</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Built with</Text>
            <Text style={styles.infoValue}>Expo + Supabase</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 24,
    backgroundColor: '#FAFAFA',
    flexGrow: 1,
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Brand.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingLeft: 4,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  rowLeft: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.black,
  },
  rowHint: {
    fontSize: 12,
    color: Brand.grayLight,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  infoLabel: {
    fontSize: 15,
    color: Brand.gray,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '500',
    color: Brand.black,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Brand.border,
    marginLeft: 16,
  },
});
