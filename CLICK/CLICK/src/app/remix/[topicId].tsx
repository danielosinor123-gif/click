import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';
import { generateRemixDraft } from '@/lib/api/ai';
import { createRemix } from '@/lib/api/remixes';
import { fetchTopicById } from '@/lib/api/topics';
import { REMIX_TYPES, type Topic } from '@/lib/types';

export default function CreateRemixScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const { user } = useAuth();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [remixType, setRemixType] = useState<string>(REMIX_TYPES[0]);
  const [content, setContent] = useState('');
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!topicId) return;
    fetchTopicById(topicId)
      .then(setTopic)
      .catch(() => Alert.alert('Error', 'Could not load topic.'));
  }, [topicId]);

  async function handleGenerate() {
    if (!topic) return;

    setGenerating(true);
    try {
      const draft = await generateRemixDraft({
        topicTitle: topic.title,
        topicContent: topic.content,
        remixType,
      });
      setContent(draft);
    } catch (error) {
      Alert.alert(
        'AI unavailable',
        error instanceof Error
          ? error.message
          : 'Deploy the generate-remix edge function and set OPENAI_API_KEY in Supabase.'
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handlePublish() {
    if (!user || !topicId || !content.trim()) {
      Alert.alert('Missing content', 'Write or generate remix content before publishing.');
      return;
    }

    setPublishing(true);
    try {
      await createRemix({
        topicId,
        authorId: user.id,
        remixType,
        content,
      });
      router.replace({ pathname: '/topic/[id]', params: { id: topicId } });
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not publish remix.');
    } finally {
      setPublishing(false);
    }
  }

  if (!topic) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Brand.yellow} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.sourceLabel}>Remixing</Text>
      <Text style={styles.sourceTitle}>{topic.title}</Text>

      <Text style={styles.sectionLabel}>Remix type</Text>
      <View style={styles.chips}>
        {REMIX_TYPES.map((type) => (
          <Pressable
            key={type}
            onPress={() => setRemixType(type)}
            style={[styles.chip, remixType === type && styles.chipActive]}>
            <Text style={[styles.chipText, remixType === type && styles.chipTextActive]}>{type}</Text>
          </Pressable>
        ))}
      </View>

      <Button
        label={generating ? 'Generating…' : 'Generate draft with AI'}
        onPress={handleGenerate}
        loading={generating}
        variant="secondary"
      />

      <Text style={styles.sectionLabel}>Remix content (edit before publishing)</Text>
      <TextInput
        style={styles.textArea}
        value={content}
        onChangeText={setContent}
        placeholder="AI draft will appear here…"
        placeholderTextColor={Brand.gray}
        multiline
        textAlignVertical="top"
      />

      <Button label="Publish remix" onPress={handlePublish} loading={publishing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 14,
    backgroundColor: '#FAFAFA',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sourceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Brand.gray,
    textTransform: 'uppercase',
  },
  sourceTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Brand.black,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.black,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  chipActive: {
    backgroundColor: Brand.yellow,
    borderColor: Brand.yellow,
  },
  chipText: {
    fontSize: 13,
    color: Brand.black,
  },
  chipTextActive: {
    fontWeight: '700',
  },
  textArea: {
    minHeight: 220,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    lineHeight: 24,
    color: Brand.black,
    backgroundColor: Brand.white,
  },
});
