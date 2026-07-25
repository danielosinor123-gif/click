import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/brand';

type AvatarProps = {
  name?: string | null;
  imageUrl?: string | null;
  size?: number;
  onPress?: () => void;
};

function getInitials(name?: string | null): string {
  const value = name?.trim();
  if (!value) return '?';

  const parts = value.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function AvatarFallback({
  name,
  size,
}: {
  name?: string | null;
  size: number;
}) {
  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{getInitials(name)}</Text>
    </View>
  );
}

export function Avatar({ name, imageUrl, size = 96, onPress }: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(imageUrl) && !imageFailed;

  const content = showImage ? (
    <Image
      key={imageUrl ?? 'avatar'}
      source={{ uri: imageUrl! }}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      onError={() => setImageFailed(true)}
      pointerEvents="none"
    />
  ) : (
    <AvatarFallback name={name} size={size} />
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: Brand.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Brand.black,
  },
  initials: {
    fontWeight: '800',
    color: Brand.black,
  },
  pressed: {
    opacity: 0.85,
  },
});
