import { Link, router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ClickLogo } from '@/components/click-logo';
import { SetupBanner } from '@/components/setup-banner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';

export default function LoginScreen() {
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Enter your email and password.');
      return;
    }

    setLoading(true);
  try {
  await signIn(email.trim(), password);

  Alert.alert('Success', 'Login succeeded');

  router.replace('/(tabs)/feed');
} catch (error) {
  Alert.alert(
    'Login failed',
    error instanceof Error ? error.message : 'Try again.'
  );
}
  finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <ClickLogo />
            <Text style={styles.tagline}>Remix ideas, not just repost them.</Text>
          </View>

          {!isConfigured && <SetupBanner />}

          <View style={styles.form}>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />
            <Button label="Log in" onPress={handleLogin} loading={loading} disabled={!isConfigured} />
            <Link href="/(auth)/signup" asChild>
              <Text style={styles.link}>Create an account</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.yellow,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    padding: 24,
    gap: 24,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    gap: 12,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
    color: Brand.black,
    fontWeight: '500',
  },
  form: {
    gap: 16,
    backgroundColor: Brand.white,
    borderRadius: 20,
    padding: 20,
  },
  link: {
    textAlign: 'center',
    color: Brand.black,
    fontWeight: '600',
    fontSize: 15,
    marginTop: 4,
  },
});
