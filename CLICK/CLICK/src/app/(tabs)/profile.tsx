import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Avatar } from '@/components/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { Brand, Shadow } from '@/constants/brand';
import { removeAvatar, updateProfile, uploadAvatar } from '@/lib/api/profile';

type Feedback = { type: 'success' | 'error'; message: string } | null;

export default function ProfileScreen() {
  const { user, profile, profileError, refreshProfile } = useAuth();
  const serverUsername = profile?.username ?? '';
  const [usernameDraft, setUsernameDraft] = useState<string | null>(null);
  const username = usernameDraft ?? serverUsername;
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function handleSave() {
    if (!user || !username.trim()) return;

    setFeedback(null);
    setSaving(true);
    try {
      await updateProfile(user.id, { username: username.trim() });
      await refreshProfile();
      setUsernameDraft(null);
      setFeedback({ type: 'success', message: 'Profile updated.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error
          ? error.message
          : error && typeof error === 'object' && 'message' in error
            ? String((error as { message: unknown }).message)
            : 'Could not save profile.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function uploadFromUri(uri: string) {
    if (!user) return;

    setAvatarLoading(true);
    setFeedback(null);
    try {
      await uploadAvatar(user.id, uri);
      await refreshProfile();
      setFeedback({ type: 'success', message: 'Profile picture updated.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not upload profile picture.',
      });
    } finally {
      setAvatarLoading(false);
    }
  }

  async function handlePickFromLibrary() {
    setFeedback(null);

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFeedback({
        type: 'error',
        message: 'Photo library access is required to choose a profile picture.',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (result.canceled || !result.assets[0]?.uri) return;
    await uploadFromUri(result.assets[0].uri);
  }

  async function handleTakePhoto() {
    setFeedback(null);

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setFeedback({
        type: 'error',
        message: 'Camera access is required to take a profile picture.',
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (result.canceled || !result.assets[0]?.uri) return;
    await uploadFromUri(result.assets[0].uri);
  }

  function handleChangeAvatar() {
    Alert.alert('Profile picture', 'Choose a source', [
      { text: 'Photo library', onPress: () => { void handlePickFromLibrary(); } },
      { text: 'Camera', onPress: () => { void handleTakePhoto(); } },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  async function handleRemoveAvatar() {
    if (!user || !profile?.avatar_url) return;

    Alert.alert('Remove profile picture?', 'Your avatar will be removed from your profile.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setAvatarLoading(true);
          setFeedback(null);
          try {
            await removeAvatar(user.id);
            await refreshProfile();
            setFeedback({ type: 'success', message: 'Profile picture removed.' });
          } catch (error) {
            setFeedback({
              type: 'error',
              message: error instanceof Error ? error.message : 'Could not remove profile picture.',
            });
          } finally {
            setAvatarLoading(false);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {profileError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{profileError}</Text>
        </View>
      )}

      {feedback && (
        <View style={[styles.banner, feedback.type === 'success' ? styles.successBanner : styles.errorBanner]}>
          <Text style={styles.bannerIcon}>{feedback.type === 'success' ? '\u2713' : '!'}</Text>
          <Text style={[styles.bannerText, feedback.type === 'success' ? styles.successText : styles.errorText]}>
            {feedback.message}
          </Text>
        </View>
      )}

      <View style={styles.avatarCard}>
        <Avatar
          name={profile?.username ?? user?.email}
          imageUrl={profile?.avatar_url}
          size={112}
          onPress={handleChangeAvatar}
        />
        <Text style={styles.avatarHint}>Tap to change profile picture</Text>
        <View style={styles.avatarActions}>
          <Button
            label="Change photo"
            onPress={handleChangeAvatar}
            loading={avatarLoading}
            variant="secondary"
            size="sm"
          />
          {profile?.avatar_url ? (
            <Button
              label="Remove"
              onPress={handleRemoveAvatar}
              loading={avatarLoading}
              variant="ghost"
              size="sm"
            />
          ) : null}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Edit profile</Text>
        <Input
          label="Username"
          value={username}
          onChangeText={setUsernameDraft}
          autoCapitalize="none"
          placeholder="Choose a username"
        />
        <Button label="Save profile" onPress={handleSave} loading={saving} variant="secondary" />
      </View>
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
  avatarCard: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    padding: 24,
    gap: 14,
    alignItems: 'center',
    ...Shadow.md,
  },
  avatarHint: {
    fontSize: 13,
    color: Brand.gray,
    marginTop: -4,
  },
  avatarActions: {
    flexDirection: 'row',
    gap: 10,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    padding: 18,
    gap: 14,
    ...Shadow.sm,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Brand.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  banner: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  successBanner: {
    backgroundColor: Brand.successLight,
    borderColor: Brand.successBorder,
  },
  successText: {
    color: Brand.success,
  },
  errorBanner: {
    backgroundColor: Brand.dangerLight,
    borderColor: Brand.dangerBorder,
  },
  errorText: {
    color: Brand.danger,
    fontSize: 14,
    lineHeight: 20,
  },
  bannerIcon: {
    fontSize: 16,
    fontWeight: '800',
  },
  bannerText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
});
