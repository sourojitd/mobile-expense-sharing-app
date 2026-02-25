import { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useApi } from '../../../../src/hooks/useApi';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { Avatar } from '../../../../src/components/ui/Avatar';
import { COLORS } from '../../../../src/utils/constants';
import { formatRelativeTime } from '../../../../src/utils/format';
import type { Message } from '../../../../src/types';

export default function GroupChatScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { user } = useAuth();
  const { get, post } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const fetchMessages = useCallback(async () => {
    const res = await get<Message[]>(`/api/groups/${groupId}/messages?limit=50`);
    if (res.success && res.data) {
      setMessages(Array.isArray(res.data) ? res.data.reverse() : []);
    }
    setLoading(false);
  }, [get, groupId]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const sendMessage = async () => {
    if (!text.trim()) return;
    const content = text.trim();
    setText('');
    const res = await post(`/api/groups/${groupId}/messages`, { content });
    if (res.success) {
      fetchMessages();
    }
  };

  const isOwnMessage = (msg: Message) => msg.userId === user?.id;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: isDark ? COLORS.borderDark : COLORS.border }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <ArrowLeft size={24} color={fg} />
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: '600', color: fg }}>Chat</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          inverted
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => {
            const own = isOwnMessage(item);
            const isSystem = item.type === 'SYSTEM';

            if (isSystem) {
              return (
                <View style={{ alignItems: 'center', paddingVertical: 4 }}>
                  <Text style={{ fontSize: 12, color: mutedFg, fontStyle: 'italic' }}>{item.content}</Text>
                </View>
              );
            }

            return (
              <View style={{ flexDirection: 'row', justifyContent: own ? 'flex-end' : 'flex-start' }}>
                {!own && <Avatar name={item.user?.name ?? 'U'} size={28} />}
                <View
                  style={{
                    maxWidth: '75%',
                    marginLeft: own ? 0 : 8,
                    padding: 12,
                    borderRadius: 16,
                    borderBottomRightRadius: own ? 4 : 16,
                    borderBottomLeftRadius: own ? 16 : 4,
                    backgroundColor: own ? COLORS.indigo : (isDark ? COLORS.cardDark : COLORS.card),
                  }}
                >
                  {!own && (
                    <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.indigo, marginBottom: 2 }}>
                      {item.user?.name}
                    </Text>
                  )}
                  <Text style={{ fontSize: 14, color: own ? '#fff' : fg }}>{item.content}</Text>
                  <Text style={{ fontSize: 10, color: own ? 'rgba(255,255,255,0.6)' : mutedFg, marginTop: 4, textAlign: 'right' }}>
                    {formatRelativeTime(item.createdAt)}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        {/* Input */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            borderTopWidth: 1,
            borderTopColor: isDark ? COLORS.borderDark : COLORS.border,
            backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
          }}
        >
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={mutedFg}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            style={{
              flex: 1,
              height: 40,
              paddingHorizontal: 14,
              borderRadius: 20,
              backgroundColor: isDark ? COLORS.mutedDark : COLORS.muted,
              fontSize: 14,
              color: fg,
            }}
          />
          <TouchableOpacity onPress={sendMessage} style={{ marginLeft: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.indigo, alignItems: 'center', justifyContent: 'center' }}>
            <Send size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
