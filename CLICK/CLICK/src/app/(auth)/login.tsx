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

export default function LoginScreen() {
  const { signIn, session, isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(60);
  const cardOpacity = useSharedValue(0);

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 10, stiffness: 100 });
    logoOpacity.value = withTiming(1, { duration: 600 });
    cardTranslateY.value = withSpring(0, { damping: 14, stiffness: 85 });
    cardOpacity.value = withTiming(1, { duration: 800 });
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }],
  }));

  useEffect(() => {
    if (session) router.replace('/(tabs)/feed');
  }, [session]);

  async function handleLogin() {
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError('Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)/feed');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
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
            <Animated.View style={[styles.branding, logoStyle]}>
              <ClickBrandMark
                size={128}
                tagline="Remix ideas, not just repost them."
              />
            </Animated.View>

            <Animated.View style={cardStyle}>
              <GlassView glassEffectStyle="regular" style={styles.glassCard}>
                {!isConfigured && <SetupBanner />}

                <Text style={styles.formTitle}>Welcome back</Text>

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
                    autoComplete="password"
                    placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                    placeholderTextColor="rgba(17,17,17,0.3)"
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>

                {error && <Text style={styles.error}>{error}</Text>}

                <Button
                  label="Log in"
                  onPress={handleLogin}
                  loading={loading}
                  disabled={!isConfigured}
                />

                <Link href="/(auth)/signup" asChild>
                  <Pressable style={styles.linkBtn}>
                    <Text style={styles.linkText}>
                      Don&apos;t have an account?{' '}
                      <Text style={styles.linkBold}>Sign up</Text>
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
