import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

import { Avatar } from '@/components/avatar';
import { ClickButton } from '@/components/click-button';
import { Brand, Shadow } from '@/constants/brand';
import type { Topic } from '@/lib/types';

type TopicCardProps = {
  topic: Topic;
  clicked: boolean;
  onToggleClick: () => void;
  clickDisabled?: boolean;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  if (diffH < 1) return 'just now';
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function TopicCard({ topic, clicked, onToggleClick, clickDisabled }: TopicCardProps) {
  const authorName = topic.author?.username ?? 'Unknown';
  const hasRemixes = topic.remix_count > 0;

  return (
    <View style={[styles.card, hasRemixes && styles.cardWithRemixes]}>
      <Link href={{ pathname: '/topic/[id]', params: { id: topic.id } }} asChild>
        <Pressable style={styles.body}>
          <Text style={styles.title} numberOfLines={2}>{topic.title}</Text>
          <Text style={styles.preview} numberOfLines={2}>
            {topic.content}
          </Text>
          <View style={styles.metaRow}>
            <Avatar
              name={authorName}
              imageUrl={topic.author?.avatar_url}
              size={20}
            />
            <Text style={styles.meta} numberOfLines={1}>
              {authorName}
            </Text>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.meta}>{formatDate(topic.created_at)}</Text>
          </View>
        </Pressable>
      </Link>
      <View style={styles.footer}>
        <View style={styles.statsRow}>
          <ClickButton
            count={topic.click_count}
            active={clicked}
            onPress={onToggleClick}
            disabled={clickDisabled}
          />
          <View style={styles.remixStat}>
            <Text style={styles.remixIcon}>💬</Text>
            <Text style={styles.remixCount}>{topic.remix_count}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  cardWithRemixes: {
    borderLeftWidth: 3,
    borderLeftColor: Brand.yellow,
  },
  body: {
    padding: 16,
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  preview: {
    fontSize: 14,
    lineHeight: 20,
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
  footer: {
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 0,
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
});
