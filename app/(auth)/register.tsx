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
import { SUPPORTED_CURRENCIES } from '../../src/types';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { isDark } = useTheme();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Toast.show({ type: 'error', text1: 'Please fill in all required fields' });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({ type: 'error', text1: 'Passwords do not match' });
      return;
    }
    if (password.length < 8) {
      Toast.show({ type: 'error', text1: 'Password must be at least 8 characters' });
      return;
    }

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        preferredCurrency: 'USD',
      });
      Toast.show({ type: 'success', text1: 'Account created!', text2: 'Welcome to Splito.' });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Registration failed',
        text2: error instanceof Error ? error.message : 'Could not create account.',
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
        {/* Logo */}
        <View style={{ alignItems: 'center', marginBottom: 32 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              backgroundColor: COLORS.indigo,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>S</Text>
          </View>
          <Text
            style={{
              fontSize: 24,
              fontWeight: '700',
              color: isDark ? COLORS.foregroundDark : COLORS.foreground,
            }}
          >
            Create an account
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
              marginTop: 4,
            }}
          >
            Start splitting expenses with friends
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
          <Input
            label="Full Name"
            placeholder="John Doe"
            value={name}
            onChangeText={setName}
            autoComplete="name"
          />

          <View style={{ marginTop: 16 }}>
            <Input
              label="Email"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
            <View style={{ flex: 1 }}>
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Confirm"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>
          </View>

          <View style={{ marginTop: 16 }}>
            <Input
              label="Phone (optional)"
              placeholder="+1234567890"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={{ marginTop: 24 }}>
            <Button
              title="Create account"
              onPress={handleRegister}
              loading={loading}
              fullWidth
              size="lg"
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ fontSize: 14, color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground }}>
              Already have an account?{' '}
            </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.indigo }}>Sign in</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
