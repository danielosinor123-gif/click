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

import { SetupBanner } from '@/components/setup-banner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';

export default function SignupScreen() {
  const { signUp, isConfigured } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!username.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Invalid form', 'Username, email, and password (6+ chars) are required.');
      return;
    }

    setLoading(true);
    try {
      await signUp(email.trim(), password, username.trim());
      Alert.alert(
        'Account created',
        'Check your email to confirm your account, then log in.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (error) {
      Alert.alert('Sign up failed', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Join Click</Text>
          {!isConfigured && <SetupBanner />}

          <View style={styles.form}>
            <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <Button label="Sign up" onPress={handleSignup} loading={loading} disabled={!isConfigured} />
            <Link href="/(auth)/login" asChild>
              <Text style={styles.link}>Already have an account? Log in</Text>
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
    gap: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.black,
    textAlign: 'center',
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
  },
});
