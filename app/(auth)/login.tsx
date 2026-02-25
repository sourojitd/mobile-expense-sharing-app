import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Link } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { COLORS } from '../../src/utils/constants';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { isDark } = useTheme();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Toast.show({ type: 'error', text1: 'Please fill in all fields' });
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      Toast.show({ type: 'success', text1: 'Welcome back!' });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Login failed',
        text2: error instanceof Error ? error.message : 'Invalid credentials',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: isDark ? COLORS.backgroundDark : COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo area */}
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              backgroundColor: COLORS.indigo,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700' }}>S</Text>
          </View>
          <Text
            style={{
              fontSize: 28,
              fontWeight: '700',
              color: isDark ? COLORS.foregroundDark : COLORS.foreground,
            }}
          >
            Splito
          </Text>
          <Text
            style={{
              fontSize: 15,
              color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
              marginTop: 4,
            }}
          >
            Split expenses, not friendships
          </Text>
        </View>

        {/* Form */}
        <View
          style={{
            backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
            borderRadius: 20,
            padding: 24,
            borderWidth: 1,
            borderColor: isDark ? COLORS.borderDark : COLORS.border,
          }}
        >
          <Text
            style={{
              fontSize: 22,
              fontWeight: '600',
              textAlign: 'center',
              color: isDark ? COLORS.foregroundDark : COLORS.foreground,
              marginBottom: 4,
            }}
          >
            Sign in
          </Text>
          <Text
            style={{
              fontSize: 14,
              textAlign: 'center',
              color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
              marginBottom: 24,
            }}
          >
            Enter your email and password
          </Text>

          <Input
            label="Email"
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <View style={{ marginTop: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: isDark ? COLORS.foregroundDark : COLORS.foreground,
                }}
              >
                Password
              </Text>
              <Link href="/(auth)/forgot-password" asChild>
                <TouchableOpacity>
                  <Text style={{ fontSize: 12, color: COLORS.indigo }}>Forgot password?</Text>
                </TouchableOpacity>
              </Link>
            </View>
            <Input
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />
          </View>

          <View style={{ marginTop: 24 }}>
            <Button
              title="Sign in"
              onPress={handleLogin}
              loading={loading}
              fullWidth
              size="lg"
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ fontSize: 14, color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground }}>
              Don't have an account?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.indigo }}>Sign up</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
