import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassView } from 'expo-glass-effect';

import { ClickBrandMark } from '@/components/click-brand-mark';
import { SetupBanner } from '@/components/setup-banner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';

export default function SignupScreen() {
  const { signUp, session, isConfigured } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const cardTranslateY = useSharedValue(60);
  const cardOpacity = useSharedValue(0);

  useEffect(() => {
    cardTranslateY.value = withSpring(0, { damping: 14, stiffness: 85 });
    cardOpacity.value = withTiming(1, { duration: 800 });
  }, [cardOpacity, cardTranslateY]);

  useEffect(() => {
    if (session) router.replace('/(tabs)/feed');
  }, [session]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }],
  }));

  async function handleSignup() {
    setError(null);
    if (!username.trim() || !email.trim() || password.length < 6) {
      setError('Username, email, and password (6+ chars) are required.');
      return;
    }
    setLoading(true);
    try {
      const { hasSession } = await signUp(email.trim(), password, username.trim());
      if (hasSession) {
        router.replace('/(tabs)/feed');
      } else {
        router.replace('/(auth)/login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.bgPrimary} />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.branding}>
              <ClickBrandMark
                size={128}
                tagline="Join the remix revolution."
              />
            </View>

            <Animated.View style={cardStyle}>
              <GlassView glassEffectStyle="regular" style={styles.glassCard}>
                {!isConfigured && <SetupBanner />}

                <Text style={styles.formTitle}>Create account</Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Username</Text>
                  <TextInput
                    style={[
                      styles.input,
                      focusedField === 'username' && styles.inputFocused,
                    ]}
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoComplete="username"
                    placeholder="coolperson42"
                    placeholderTextColor="rgba(17,17,17,0.3)"
                    onFocus={() => setFocusedField('username')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Email</Text>
                  <TextInput
                    style={[
                      styles.input,
                      focusedField === 'email' && styles.inputFocused,
                    ]}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                    placeholder="your@email.com"
                    placeholderTextColor="rgba(17,17,17,0.3)"
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <TextInput
                    style={[
                      styles.input,
                      focusedField === 'password' && styles.inputFocused,
                    ]}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoComplete="new-password"
                    placeholder="Min. 6 characters"
                    placeholderTextColor="rgba(17,17,17,0.3)"
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>

                {error && <Text style={styles.error}>{error}</Text>}

                <Button
                  label="Create account"
                  onPress={handleSignup}
                  loading={loading}
                  disabled={!isConfigured}
                />

                <Link href="/(auth)/login" asChild>
                  <Pressable style={styles.linkBtn}>
                    <Text style={styles.linkText}>
                      Already have an account?{' '}
                      <Text style={styles.linkBold}>Log in</Text>
                    </Text>
                  </Pressable>
                </Link>
              </GlassView>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bgPrimary: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.yellow,
  },
  bgOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 40,
    gap: 48,
  },
  branding: {
    alignItems: 'center',
  },
  glassCard: {
    borderRadius: 24,
    padding: 28,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    gap: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Brand.black,
    marginBottom: 4,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(17,17,17,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Brand.black,
    borderWidth: 1,
    borderColor: 'rgba(17,17,17,0.1)',
  },
  inputFocused: {
    borderColor: Brand.yellow,
    backgroundColor: '#FFFFFF',
    shadowColor: Brand.yellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  error: {
    color: '#DC2626',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  linkBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkText: {
    color: 'rgba(17,17,17,0.5)',
    fontSize: 14,
  },
  linkBold: {
    color: Brand.yellow,
    fontWeight: '700',
  },
});
