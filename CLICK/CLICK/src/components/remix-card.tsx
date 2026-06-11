import { StyleSheet, Text, View } from 'react-native';

import { ClickButton } from '@/components/click-button';
import { Brand } from '@/constants/brand';
import type { Remix } from '@/lib/types';

type RemixCardProps = {
  remix: Remix;
  clicked: boolean;
  onToggleClick: () => void;
  clickDisabled?: boolean;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function RemixCard({ remix, clicked, onToggleClick, clickDisabled }: RemixCardProps) {
  const authorName = remix.author?.username ?? 'Unknown';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.type}>{remix.remix_type}</Text>
        <Text style={styles.meta}>
          {authorName} · {formatDate(remix.created_at)}
        </Text>
      </View>
      <Text style={styles.content}>{remix.content}</Text>
      <ClickButton
        count={remix.click_count}
        active={clicked}
        onPress={onToggleClick}
        disabled={clickDisabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.lightGray,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  header: {
    gap: 4,
  },
  type: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.black,
  },
  meta: {
    fontSize: 12,
    color: Brand.gray,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1F2937',
  },
});
