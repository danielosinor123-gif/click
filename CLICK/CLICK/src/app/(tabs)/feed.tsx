import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { TopicCard } from '@/components/topic-card';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';
import { fetchUserClicks } from '@/lib/api/clicks';
import { fetchRecentTopics } from '@/lib/api/topics';
import type { Topic } from '@/lib/types';
import { useClickToggle } from '@/hooks/use-click-toggle';

export default function FeedScreen() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clickError, setClickError] = useState<string | null>(null);

  const { clickedIds, setClickedIds, toggle } = useClickToggle(
    user?.id,
    new Set(),
    (message) => setClickError(message)
  );

  const loadFeed = useCallback(async () => {
    const data = await fetchRecentTopics();
    setTopics(data);
    setError(null);

    if (user) {
      const clicked = await fetchUserClicks(
        user.id,
        data.map((t) => ({ id: t.id, type: 'topic' as const }))
      );
      setClickedIds(clicked);
    }
  }, [setClickedIds, user]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadFeed()
        .catch((err) => {
          setTopics([]);
          setError(err instanceof Error ? err.message : 'Could not load feed.');
        })
        .finally(() => setLoading(false));
    }, [loadFeed])
  );

  async function onRefresh() {
    setRefreshing(true);
    setClickError(null);
    try {
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not refresh feed.');
    } finally {
      setRefreshing(false);
    }
  }

  function updateTopicCount(topicId: string, count: number) {
    setTopics((prev) => prev.map((t) => (t.id === topicId ? { ...t, click_count: count } : t)));
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Brand.yellow} />
      </View>
    );
  }

  return (
    <FlatList
      data={topics}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Brand.black}
          colors={[Brand.black]}
        />
      }
      ListHeaderComponent={
        <View style={styles.headerBlock}>
          <Text style={styles.header}>Topics</Text>
          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          {clickError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{clickError}</Text>
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyTitle}>No topics yet</Text>
          <Text style={styles.emptySubtitle}>
            Be the first to share a story, opinion, or idea. Tap + to get started.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <TopicCard
          topic={item}
          clicked={clickedIds.has(item.id)}
          clickDisabled={!user}
          onToggleClick={() =>
            toggle(item.id, 'topic', item.click_count, (count) => updateTopicCount(item.id, count))
          }
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  separator: {
    height: 10,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  headerBlock: {
    gap: 8,
    marginBottom: 10,
  },
  header: {
    fontSize: 22,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.5,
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
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.3,
  },
  emptySubtitle: {
    textAlign: 'center',
    color: Brand.gray,
    fontSize: 15,
    lineHeight: 22,
  },
});
