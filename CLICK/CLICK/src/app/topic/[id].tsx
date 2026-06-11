import { Link, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ClickButton } from '@/components/click-button';
import { RemixCard } from '@/components/remix-card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';
import { fetchUserClicks } from '@/lib/api/clicks';
import { fetchRemixesForTopic } from '@/lib/api/remixes';
import { fetchTopicById } from '@/lib/api/topics';
import type { Remix, Topic } from '@/lib/types';
import { useClickToggle } from '@/hooks/use-click-toggle';

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [remixes, setRemixes] = useState<Remix[]>([]);
  const [loading, setLoading] = useState(true);
  const { clickedIds, setClickedIds, toggle } = useClickToggle(user?.id, new Set());

  const load = useCallback(async () => {
    if (!id) return;

    const [topicData, remixData] = await Promise.all([
      fetchTopicById(id),
      fetchRemixesForTopic(id),
    ]);

    setTopic(topicData);
    setRemixes(remixData);

    if (user?.id) {
      const targets = [
        { id: topicData.id, type: 'topic' as const },
        ...remixData.map((r) => ({ id: r.id, type: 'remix' as const })),
      ];
      const clicked = await fetchUserClicks(user.id, targets);
      setClickedIds(clicked);
    }
  }, [id, setClickedIds, user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load()
        .catch(() => {
          setTopic(null);
          setRemixes([]);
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

  if (loading || !topic) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Brand.yellow} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.sourceCard}>
        <Text style={styles.badge}>Source topic</Text>
        <Text style={styles.title}>{topic.title}</Text>
        <Text style={styles.body}>{topic.content}</Text>
        <Text style={styles.meta}>
          {topic.author?.username ?? 'Unknown'} · {new Date(topic.created_at).toLocaleString()}
        </Text>
        <ClickButton
          count={topic.click_count}
          active={clickedIds.has(topic.id)}
          onPress={() =>
            toggle(topic.id, 'topic', topic.click_count, updateTopicCount)
          }
          disabled={!user}
        />
      </View>

      <Link href={{ pathname: '/remix/[topicId]', params: { topicId: topic.id } }} asChild>
        <Button label="Create remix" />
      </Link>

      <Text style={styles.sectionTitle}>Remixes ({remixes.length})</Text>
      {remixes.length === 0 ? (
        <Text style={styles.empty}>No remixes yet. Be the first to reinterpret this topic.</Text>
      ) : (
        remixes.map((remix) => (
          <RemixCard
            key={remix.id}
            remix={remix}
            clicked={clickedIds.has(remix.id)}
            clickDisabled={!user}
            onToggleClick={() =>
              toggle(remix.id, 'remix', remix.click_count, (count) =>
                updateRemixCount(remix.id, count)
              )
            }
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
    backgroundColor: '#FAFAFA',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sourceCard: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: Brand.yellow,
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    color: Brand.gray,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Brand.black,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#1F2937',
  },
  meta: {
    fontSize: 13,
    color: Brand.gray,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.black,
  },
  empty: {
    color: Brand.gray,
    fontSize: 14,
    lineHeight: 20,
  },
});
