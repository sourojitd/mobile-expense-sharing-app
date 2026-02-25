import { useState } from 'react';
import { View, Text, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useApi } from '../../../src/hooks/useApi';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Input } from '../../../src/components/ui/Input';
import { Button } from '../../../src/components/ui/Button';
import { COLORS } from '../../../src/utils/constants';

export default function CreateGroupScreen() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const { post } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const handleCreate = async () => {
    if (!name.trim()) {
      Toast.show({ type: 'error', text1: 'Group name is required' });
      return;
    }
    setLoading(true);
    try {
      const res = await post('/api/groups', {
        name: name.trim(),
        description: description.trim() || undefined,
      });
      if (res.success) {
        Toast.show({ type: 'success', text1: 'Group created!' });
        router.back();
      } else {
        Toast.show({ type: 'error', text1: res.error || 'Failed to create group' });
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to create group' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
            <ArrowLeft size={24} color={fg} />
          </TouchableOpacity>

          <Text style={{ fontSize: 24, fontWeight: '700', color: fg, marginBottom: 24 }}>Create Group</Text>

          <Input
            label="Group Name"
            placeholder="e.g., Trip to Goa"
            value={name}
            onChangeText={setName}
          />

          <View style={{ marginTop: 16 }}>
            <Input
              label="Description (optional)"
              placeholder="What's this group for?"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              style={{ height: 80, textAlignVertical: 'top', paddingTop: 12 }}
            />
          </View>

          <View style={{ marginTop: 32 }}>
            <Button title="Create Group" onPress={handleCreate} loading={loading} fullWidth size="lg" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
