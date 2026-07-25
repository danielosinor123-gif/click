import { Redirect } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ClickBrandMark } from '@/components/click-brand-mark';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';

export default function Index() {
  const { session, isLoading, isConfigured } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ClickBrandMark size={96} />
        <Text style={styles.loadingText}>Connecting...</Text>
      </View>
    );
  }

  if (!isConfigured) {
    return <Redirect href="/(auth)/login" />;
  }

  if (session) {
    return <Redirect href="/(tabs)/feed" />;
  }

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Brand.yellow,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: Brand.black,
    fontWeight: '500',
  },
});
