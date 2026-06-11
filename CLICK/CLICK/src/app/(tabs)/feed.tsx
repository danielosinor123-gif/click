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
  const { clickedIds, setClickedIds, toggle } = useClickToggle(user?.id, new Set());

  const loadFeed = useCallback(async () => {
    const data = await fetchRecentTopics();
    setTopics(data);

    if (user?.id) {
      const clicked = await fetchUserClicks(
        user.id,
        data.map((t) => ({ id: t.id, type: 'topic' as const }))
      );
      setClickedIds(clicked);
    }
  }, [setClickedIds, user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadFeed()
        .catch(() => setTopics([]))
        .finally(() => setLoading(false));
    }, [loadFeed])
  );

  async function onRefresh() {
    setRefreshing(true);
    try {
      await loadFeed();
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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Brand.black} />}
      ListHeaderComponent={<Text style={styles.header}>Source topics</Text>}
      ListEmptyComponent={
        <Text style={styles.empty}>No topics yet. Create the first one from the Create tab.</Text>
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
    height: 12,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  header: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.gray,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: {
    textAlign: 'center',
    color: Brand.gray,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 40,
    paddingHorizontal: 24,
  },
});
