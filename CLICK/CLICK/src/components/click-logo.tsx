import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export function ClickLogo() {
  return <ThemedText style={styles.logo}>CLICK</ThemedText>;
}

const styles = StyleSheet.create({
  logo: {
    fontSize: 56,
    lineHeight: 60,
    fontWeight: '700',
    letterSpacing: 6,
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
});
