import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

type ClickBrandMarkProps = {
  size?: number;
  tagline?: string;
  style?: StyleProp<ViewStyle>;
};

export function ClickBrandMark({ size = 120, tagline, style }: ClickBrandMarkProps) {
  return (
    <View style={[styles.container, style]}>
      <Image
        source={require('@/assets/images/logo.png')}
        style={{ width: size, height: size, borderRadius: size * 0.22 }}
        contentFit="contain"
      />
      {tagline ? <Text style={styles.tagline}>{tagline}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(17,17,17,0.6)',
    textAlign: 'center',
    fontWeight: '500',
    maxWidth: 280,
  },
});
