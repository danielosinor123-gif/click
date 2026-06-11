import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

import { ClickButton } from '@/components/click-button';
import { Brand } from '@/constants/brand';
import type { Topic } from '@/lib/types';

type TopicCardProps = {
  topic: Topic;
  clicked: boolean;
  onToggleClick: () => void;
  clickDisabled?: boolean;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TopicCard({ topic, clicked, onToggleClick, clickDisabled }: TopicCardProps) {
  const authorName = topic.author?.username ?? 'Unknown';

  return (
    <View style={styles.card}>
      <Link href={{ pathname: '/topic/[id]', params: { id: topic.id } }} asChild>
        <Pressable style={styles.body}>
          <Text style={styles.title}>{topic.title}</Text>
          <Text style={styles.preview} numberOfLines={3}>
            {topic.content}
          </Text>
          <Text style={styles.meta}>
            {authorName} · {formatDate(topic.created_at)}
          </Text>
        </Pressable>
      </Link>
      <ClickButton
        count={topic.click_count}
        active={clicked}
        onPress={onToggleClick}
        disabled={clickDisabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  body: {
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.black,
  },
  preview: {
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  meta: {
    fontSize: 13,
    color: Brand.gray,
  },
});
