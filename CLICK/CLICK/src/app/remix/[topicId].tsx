import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Brand, Shadow } from '@/constants/brand';
import { generateRemixDraft } from '@/lib/api/ai';
import {
  computePreferences,
  fetchRecentRemixes,
  getStyleSummary,
  trackInteraction,
} from '@/lib/api/preferences';
import { ensureProfile } from '@/lib/api/profile';
import { createRemix } from '@/lib/api/remixes';
import { fetchTopicById } from '@/lib/api/topics';
import { getRouteParam } from '@/lib/route-params';
import { REMIX_TYPES, type RemixPreferences, type Topic } from '@/lib/types';

export default function CreateRemixScreen() {
  const params = useLocalSearchParams<{ topicId: string | string[] }>();
  const topicId = getRouteParam(params.topicId);
  const { user, session, isLoading: authLoading } = useAuth();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [remixType, setRemixType] = useState<string>(REMIX_TYPES[0]);
  const [content, setContent] = useState('');
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [styleDescription, setStyleDescription] = useState('');
  const [preferences, setPreferences] = useState<RemixPreferences | null>(null);
  const [fewShotExamples, setFewShotExamples] = useState<
    { remix_type: string; content: string; topic_title: string }[]
  >([]);
  const [styleSummary, setStyleSummary] = useState<string | null>(null);
  const aiDraftRef = useRef('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!topicId) {
        if (!cancelled) {
          setError('Topic not found.');
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const topicData = await fetchTopicById(topicId);
        if (!cancelled) {
          setTopic(topicData);
          setError(null);
        }

        if (user) {
          const [prefs, examples] = await Promise.all([
            computePreferences(user.id),
            fetchRecentRemixes(user.id),
          ]);
          if (!cancelled) {
            setPreferences(prefs);
            setFewShotExamples(examples);
            setStyleSummary(getStyleSummary(prefs));

            if (prefs.dominantType && REMIX_TYPES.includes(prefs.dominantType as typeof REMIX_TYPES[number])) {
              setRemixType(prefs.dominantType);
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setTopic(null);
          setError(err instanceof Error ? err.message : 'Could not load topic.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [topicId, user]);

  async function handleGenerate() {
    if (!topic || !user) return;

    setGenerating(true);
    try {
      const draft = await generateRemixDraft({
        topicTitle: topic.title,
        topicContent: topic.content,
        remixType,
        styleDescription: styleDescription.trim() || undefined,
        preferences: preferences ?? undefined,
        fewShotExamples,
      });

      aiDraftRef.current = draft;
      setContent(draft);

      await trackInteraction({
        userId: user.id,
        remixType,
        topicId: topic.id,
        generated: true,
        published: false,
        editDistance: 0,
        contentLength: draft.length,
      });
    } catch (err) {
      Alert.alert(
        'AI unavailable',
        err instanceof Error
          ? err.message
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
      await ensureProfile(user);
      await createRemix({
        topicId,
        authorId: user.id,
        remixType,
        content,
      });

      const editDistance = computeEditDistance(aiDraftRef.current, content);
      await trackInteraction({
        userId: user.id,
        remixType,
        topicId,
        generated: aiDraftRef.current.length > 0,
        published: true,
        editDistance,
        contentLength: content.length,
      });

      router.replace({ pathname: '/topic/[id]', params: { id: topicId } });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Could not publish remix.');
    } finally {
      setPublishing(false);
    }
  }

  if (authLoading || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Brand.yellow} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  if (error || !topic) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>😵</Text>
        <Text style={styles.error}>{error ?? 'Topic not found.'}</Text>
        <Button label="Back to feed" variant="secondary" onPress={() => router.replace('/(tabs)/feed')} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.sourceCard}>
          <View style={styles.sourceBadge}>
            <Text style={styles.sourceBadgeText}>REMIXING</Text>
          </View>
          <Text style={styles.sourceTitle} numberOfLines={2}>{topic.title}</Text>
        </View>

        {styleSummary && (
          <View style={styles.insightBanner}>
            <Text style={styles.insightIcon}>🧠</Text>
            <Text style={styles.insightText}>{styleSummary}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Remix type</Text>
          <View style={styles.chips}>
            {REMIX_TYPES.map((type) => {
              const isPreferred = preferences?.dominantType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setRemixType(type)}
                  style={[
                    styles.chip,
                    remixType === type && styles.chipActive,
                    isPreferred && remixType !== type && styles.chipPreferred,
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      remixType === type && styles.chipTextActive,
                      isPreferred && remixType !== type && styles.chipTextPreferred,
                    ]}>
                    {isPreferred ? '* ' : ''}{type}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Style instructions</Text>
          <Text style={styles.sectionHint}>
            Optional. Tell the AI exactly how to write this remix.
          </Text>
          <TextInput
            style={styles.styleInput}
            value={styleDescription}
            onChangeText={setStyleDescription}
            placeholder="e.g. Be sarcastic, use short sentences, sound like a tired millennial..."
            placeholderTextColor={Brand.grayLight}
            multiline
            textAlignVertical="top"
          />
        </View>

        <Button
          label={generating ? 'Generating...' : 'Generate draft with AI'}
          onPress={handleGenerate}
          loading={generating}
          variant="secondary"
          disabled={generating}
        />

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Remix content</Text>
          <Text style={styles.sectionHint}>Edit the AI draft before publishing</Text>
        </View>

        <View style={styles.editorCard}>
          <TextInput
            style={styles.textArea}
            value={content}
            onChangeText={setContent}
            placeholder="AI draft will appear here..."
            placeholderTextColor={Brand.grayLight}
            multiline
            textAlignVertical="top"
          />
        </View>

        <Button
          label="Publish remix"
          onPress={handlePublish}
          loading={publishing}
          disabled={!content.trim()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function computeEditDistance(a: string, b: string): number {
  if (!a) return b.length;
  if (!b) return a.length;

  const lenA = a.length;
  const lenB = b.length;
  const maxLen = Math.max(lenA, lenB);

  if (maxLen === 0) return 0;

  let diff = 0;
  const len = Math.min(lenA, lenB);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) diff++;
  }
  diff += Math.abs(lenA - lenB);

  return Math.round((diff / maxLen) * 100);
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: '#FAFAFA',
  },
  sourceCard: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1.5,
    borderColor: Brand.yellow,
    ...Shadow.sm,
  },
  sourceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Brand.yellow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sourceBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: 0.5,
  },
  sourceTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  insightBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  insightIcon: {
    fontSize: 16,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    color: '#6D28D9',
    lineHeight: 18,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.black,
    letterSpacing: -0.2,
  },
  sectionHint: {
    fontSize: 13,
    color: Brand.gray,
    marginTop: -4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
    backgroundColor: Brand.white,
    borderWidth: 1.5,
    borderColor: Brand.border,
  },
  chipActive: {
    backgroundColor: Brand.yellow,
    borderColor: Brand.yellow,
  },
  chipPreferred: {
    borderColor: '#C4B5FD',
    backgroundColor: '#F5F3FF',
  },
  chipText: {
    fontSize: 13,
    color: Brand.grayDark,
    fontWeight: '500',
  },
  chipTextActive: {
    fontWeight: '700',
    color: Brand.black,
  },
  chipTextPreferred: {
    color: '#7C3AED',
    fontWeight: '600',
  },
  styleInput: {
    minHeight: 100,
    borderWidth: 1.5,
    borderColor: Brand.border,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    color: Brand.black,
    backgroundColor: Brand.white,
  },
  editorCard: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Brand.border,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  textArea: {
    minHeight: 220,
    padding: 16,
    fontSize: 16,
    lineHeight: 25,
    color: Brand.black,
  },
  error: {
    color: Brand.danger,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  errorIcon: {
    fontSize: 36,
  },
});
