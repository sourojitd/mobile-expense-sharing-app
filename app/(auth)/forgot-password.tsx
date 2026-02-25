import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useApi } from '../../src/hooks/useApi';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { COLORS } from '../../src/utils/constants';
import { ArrowLeft } from 'lucide-react-native';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { post } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!email.trim()) {
      Toast.show({ type: 'error', text1: 'Please enter your email' });
      return;
    }
    setLoading(true);
    try {
      await post('/api/auth/forgot-password', { email: email.trim() });
      setSent(true);
      Toast.show({ type: 'success', text1: 'Reset link sent', text2: 'Check your email' });
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to send reset link' });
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
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 32 }}>
          <ArrowLeft size={24} color={isDark ? COLORS.foregroundDark : COLORS.foreground} />
        </TouchableOpacity>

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
              marginBottom: 8,
            }}
          >
            {sent ? 'Check your email' : 'Reset password'}
          </Text>
          <Text
            style={{
              fontSize: 14,
              textAlign: 'center',
              color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
              marginBottom: 24,
            }}
          >
            {sent
              ? 'We sent a password reset link to your email.'
              : 'Enter your email and we\'ll send you a reset link.'}
          </Text>

          {!sent && (
            <>
              <Input
                label="Email"
                placeholder="name@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <View style={{ marginTop: 20 }}>
                <Button title="Send reset link" onPress={handleSubmit} loading={loading} fullWidth size="lg" />
              </View>
            </>
          )}

          {sent && (
            <Button title="Back to login" onPress={() => router.replace('/(auth)/login')} fullWidth variant="outline" size="lg" />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
