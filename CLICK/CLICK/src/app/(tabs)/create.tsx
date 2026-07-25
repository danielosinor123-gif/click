import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';
import { ensureProfile } from '@/lib/api/profile';
import { createTopic } from '@/lib/api/topics';

export default function CreateTopicScreen() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePublish() {
    if (!user) return;

    setError(null);

    if (!title.trim() || !content.trim()) {
      setError('Add a title and body for your source topic.');
      return;
    }

    setLoading(true);
    try {
      await ensureProfile(user);
      const topic = await createTopic({
        title,
        content,
        authorId: user.id,
      });
      setTitle('');
      setContent('');
      router.push({ pathname: '/topic/[id]', params: { id: topic.id } });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Could not create topic.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>New topic</Text>
          <Text style={styles.heroHint}>
            Share a news story, opinion, or discussion. Others will remix it in new voices and
            perspectives.
          </Text>
        </View>

        <View style={styles.card}>
          <Input
            label="Title"
            value={title}
            onChangeText={setTitle}
            placeholder="What's the topic?"
          />
          <View style={styles.field}>
            <Text style={styles.label}>Body</Text>
            <TextInput
              style={styles.textArea}
              value={content}
              onChangeText={setContent}
              placeholder="Paste or write the source content..."
              placeholderTextColor={Brand.grayLight}
              multiline
              textAlignVertical="top"
            />
          </View>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button label="Publish source topic" onPress={handlePublish} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scroll: {
    padding: 16,
    gap: 16,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  heroIcon: {
    fontSize: 36,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.3,
  },
  heroHint: {
    fontSize: 14,
    lineHeight: 20,
    color: Brand.gray,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    padding: 18,
    gap: 16,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.black,
    letterSpacing: -0.2,
  },
  errorBanner: {
    backgroundColor: Brand.dangerLight,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Brand.dangerBorder,
  },
  errorText: {
    color: Brand.danger,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  textArea: {
    minHeight: 180,
    borderWidth: 1.5,
    borderColor: Brand.border,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    lineHeight: 24,
    color: Brand.black,
    backgroundColor: Brand.white,
  },
});
