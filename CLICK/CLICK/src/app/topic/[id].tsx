import { Link, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Avatar } from '@/components/avatar';
import { ClickButton } from '@/components/click-button';
import { RemixCard } from '@/components/remix-card';
import { useAuth } from '@/contexts/auth-context';
import { Brand, Shadow } from '@/constants/brand';
import { fetchUserClicks } from '@/lib/api/clicks';
import { deleteRemix, fetchRemixesForTopic } from '@/lib/api/remixes';
import { deleteTopic, fetchTopicById } from '@/lib/api/topics';
import { getRouteParam } from '@/lib/route-params';
import type { Remix, Topic } from '@/lib/types';
import { useClickToggle } from '@/hooks/use-click-toggle';

type SortMode = 'latest' | 'popular';

export default function TopicDetailScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const topicId = getRouteParam(params.id);
  const { user } = useAuth();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [remixes, setRemixes] = useState<Remix[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clickError, setClickError] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('latest');

  const { clickedIds, setClickedIds, toggle } = useClickToggle(
    user?.id,
    new Set(),
    (message) => setClickError(message)
  );

  const load = useCallback(async () => {
    if (!topicId) {
      setError('Topic not found.');
      setTopic(null);
      return;
    }

    const [topicData, remixData] = await Promise.all([
      fetchTopicById(topicId),
      fetchRemixesForTopic(topicId, sortMode),
    ]);

    setTopic(topicData);
    setRemixes(remixData);
    setError(null);

    if (user) {
      const targets = [
        { id: topicData.id, type: 'topic' as const },
        ...remixData.map((r) => ({ id: r.id, type: 'remix' as const })),
      ];
      const clicked = await fetchUserClicks(user.id, targets);
      setClickedIds(clicked);
    }
  }, [topicId, setClickedIds, user, sortMode]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setError(null);
      load()
        .catch((err) => {
          setTopic(null);
          setRemixes([]);
          setError(err instanceof Error ? err.message : 'Could not load topic.');
        })
        .finally(() => setLoading(false));
    }, [load])
  );

  function updateTopicCount(count: number) {
    setTopic((prev) => (prev ? { ...prev, click_count: count } : prev));
  }

  function updateRemixCount(remixId: string, count: number) {
    setRemixes((prev) => prev.map((r) => (r.id === remixId ? { ...r, click_count: count } : r)));
  }

  function handleFabPress() {
    if (!topic) return;
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    router.push({ pathname: '/remix/[topicId]', params: { topicId: topic.id } });
  }

  function handleDeleteTopic() {
    if (!topic) return;
    Alert.alert('Delete topic?', 'All takes on this topic will be removed. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTopic(topic.id);
            router.replace('/(tabs)/feed');
          } catch (err) {
            Alert.alert('Error', err instanceof Error ? err.message : 'Could not delete topic.');
          }
        },
      },
    ]);
  }

  function handleDeleteRemix(remixId: string) {
    Alert.alert('Delete take?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteRemix(remixId);
            setRemixes((prev) => prev.filter((r) => r.id !== remixId));
          } catch (err) {
            Alert.alert('Error', err instanceof Error ? err.message : 'Could not delete take.');
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Brand.yellow} />
      </View>
    );
  }

  if (error || !topic) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>😵</Text>
        <Text style={styles.error}>{error ?? 'Topic not found.'}</Text>
        <Link href="/(tabs)/feed" asChild>
          <Pressable style={styles.backButton}>
            <Text style={styles.backButtonText}>Back to topics</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  const sortedRemixes = [...remixes].sort((a, b) => {
    if (sortMode === 'popular') return b.click_count - a.click_count;
    return 0;
  });

  const isTopicOwner = user?.id === topic.author_id;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {clickError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{clickError}</Text>
          </View>
        ) : null}

        <View style={styles.sourceCard}>
          <View style={styles.sourceHeader}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>SOURCE</Text>
            </View>
            <View style={styles.spacer} />
            {isTopicOwner ? (
              <Pressable onPress={handleDeleteTopic} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <View style={styles.trashIcon}>
                  <View style={styles.trashLid} />
                  <View style={styles.trashBody} />
                </View>
              </Pressable>
            ) : null}
          </View>
          <Text style={styles.title}>{topic.title}</Text>
          <Text style={styles.body}>{topic.content}</Text>
          <View style={styles.metaRow}>
            <Avatar
              name={topic.author?.username}
              imageUrl={topic.author?.avatar_url}
              size={24}
            />
            <Text style={styles.meta}>
              {topic.author?.username ?? 'Unknown'}
            </Text>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.meta}>
              {new Date(topic.created_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>
          <View style={styles.sourceFooter}>
            <View style={styles.statsRow}>
              <ClickButton
                count={topic.click_count}
                active={clickedIds.has(topic.id)}
                onPress={() =>
                  toggle(topic.id, 'topic', topic.click_count, updateTopicCount)
                }
                disabled={!user}
              />
              <View style={styles.remixStat}>
                <Text style={styles.remixIcon}>💬</Text>
                <Text style={styles.remixCount}>{topic.remix_count}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sortBar}>
          <Text style={styles.sectionTitle}>
            Takes{' '}
            <Text style={styles.countText}>({remixes.length})</Text>
          </Text>
          <View style={styles.sortPills}>
            <Pressable
              onPress={() => setSortMode('latest')}
              style={[styles.pill, sortMode === 'latest' && styles.pillActive]}>
              <Text style={[styles.pillText, sortMode === 'latest' && styles.pillTextActive]}>
                Latest
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSortMode('popular')}
              style={[styles.pill, sortMode === 'popular' && styles.pillActive]}>
              <Text style={[styles.pillText, sortMode === 'popular' && styles.pillTextActive]}>
                Most Clicked
              </Text>
            </Pressable>
          </View>
        </View>

        {sortedRemixes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎨</Text>
            <Text style={styles.emptyTitle}>No takes yet</Text>
            <Text style={styles.emptySubtitle}>
              Be the first to reinterpret this topic in a new voice or perspective.
            </Text>
          </View>
        ) : (
          sortedRemixes.map((remix) => (
            <RemixCard
              key={remix.id}
              remix={remix}
              clicked={clickedIds.has(remix.id)}
              clickDisabled={!user}
              currentUserId={user?.id}
              onDelete={handleDeleteRemix}
              onToggleClick={() =>
                toggle(remix.id, 'remix', remix.click_count, (count) =>
                  updateRemixCount(remix.id, count)
                )
              }
            />
          ))
        )}
      </ScrollView>

      <Pressable onPress={handleFabPress} style={styles.fab}>
        <Text style={styles.fabIcon}>✨</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scroll: {
    padding: 16,
    gap: 14,
    paddingBottom: 100,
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
    borderRadius: 18,
    padding: 18,
    gap: 12,
    borderWidth: 2,
    borderColor: Brand.yellow,
    ...Shadow.sm,
  },
  sourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: Brand.yellow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: 0.5,
  },
  spacer: {
    flex: 1,
  },
  trashIcon: {
    width: 14,
    height: 16,
    alignItems: 'center',
  },
  trashLid: {
    width: 12,
    height: 2,
    backgroundColor: Brand.grayLight,
    borderRadius: 1,
  },
  trashBody: {
    width: 10,
    height: 10,
    borderWidth: 1.5,
    borderColor: Brand.grayLight,
    borderTopWidth: 0,
    borderRadius: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    color: Brand.grayDark,
  },
  meta: {
    fontSize: 12,
    color: Brand.gray,
  },
  dot: {
    fontSize: 12,
    color: Brand.grayLight,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  sourceFooter: {
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  remixStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  remixIcon: {
    fontSize: 14,
  },
  remixCount: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.gray,
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.3,
  },
  countText: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.gray,
  },
  sortPills: {
    flexDirection: 'row',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Brand.lightGray,
  },
  pillActive: {
    backgroundColor: Brand.black,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: Brand.gray,
  },
  pillTextActive: {
    color: Brand.white,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Brand.black,
  },
  emptySubtitle: {
    color: Brand.gray,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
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
    lineHeight: 20,
    textAlign: 'center',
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
  backButton: {
    backgroundColor: Brand.black,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: Brand.white,
    fontSize: 14,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Brand.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  fabIcon: {
    fontSize: 24,
  },
});
