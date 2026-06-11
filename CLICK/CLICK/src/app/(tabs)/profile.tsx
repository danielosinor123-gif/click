import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';
import { updateProfile } from '@/lib/api/profile';
import { router } from 'expo-router';

export default function ProfileScreen() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [username, setUsername] = useState(profile?.username ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUsername(profile?.username ?? '');
  }, [profile?.username]);

  async function handleSave() {
    if (!user || !username.trim()) return;

    setSaving(true);
    try {
      await updateProfile(user.id, { username: username.trim() });
      await refreshProfile();
      Alert.alert('Saved', 'Profile updated.');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.replace('/(auth)/login');
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{profile?.email ?? user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
        <Button label="Save profile" onPress={handleSave} loading={saving} variant="secondary" />
      </View>

      <Button label="Sign out" onPress={handleSignOut} variant="ghost" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
    backgroundColor: '#FAFAFA',
    flexGrow: 1,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.gray,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 16,
    color: Brand.black,
  },
});
