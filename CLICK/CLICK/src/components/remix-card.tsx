import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { ClickButton } from '@/components/click-button';
import { Brand } from '@/constants/brand';
import type { Remix } from '@/lib/types';

type RemixCardProps = {
  remix: Remix;
  clicked: boolean;
  onToggleClick: () => void;
  clickDisabled?: boolean;
  currentUserId?: string;
  onDelete?: (remixId: string) => void;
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

function remixTypeColor(type: string): string {
  const t = type.toLowerCase();
  if (t.includes('gen z') || t.includes('millennial')) return '#8B5CF6';
  if (t.includes('professional') || t.includes('academic')) return '#2563EB';
  if (t.includes('conservative') || t.includes('progressive')) return '#DC2626';
  if (t.includes('nigerian') || t.includes('japanese')) return '#059669';
  if (t.includes('satirical') || t.includes('eli5')) return '#D97706';
  return Brand.gray;
}

export function RemixCard({ remix, clicked, onToggleClick, clickDisabled, currentUserId, onDelete }: RemixCardProps) {
  const authorName = remix.author?.username ?? 'Unknown';
  const tagColor = remixTypeColor(remix.remix_type);
  const isOwner = currentUserId && currentUserId === remix.author_id;

  function handleDelete() {
    Alert.alert('Delete take?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete?.(remix.id),
      },
    ]);
  }

  return (
    <View style={[styles.card, { borderLeftColor: tagColor }]}>
      <View style={styles.header}>
        <Avatar name={authorName} imageUrl={remix.author?.avatar_url} size={22} />
        <View style={[styles.dot, { backgroundColor: tagColor }]} />
        <Text style={styles.type}>{remix.remix_type}</Text>
        <Text style={styles.meta}>·</Text>
        <Text style={styles.meta} numberOfLines={1}>{authorName}</Text>
        <Text style={styles.meta}>·</Text>
        <Text style={styles.meta}>{formatDate(remix.created_at)}</Text>
        <View style={styles.spacer} />
        {isOwner && onDelete ? (
          <Pressable onPress={handleDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <View style={styles.trashIcon}>
              <View style={styles.trashLid} />
              <View style={styles.trashBody} />
            </View>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.content}>{remix.content}</Text>
      <View style={styles.footer}>
        <ClickButton
          count={remix.click_count}
          active={clicked}
          onPress={onToggleClick}
          disabled={clickDisabled}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderLeftWidth: 3,
    borderLeftColor: Brand.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  type: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.black,
    letterSpacing: -0.1,
  },
  meta: {
    fontSize: 12,
    color: Brand.gray,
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
  content: {
    fontSize: 15,
    lineHeight: 21,
    color: Brand.grayDark,
  },
  footer: {
    marginTop: 4,
  },
});
