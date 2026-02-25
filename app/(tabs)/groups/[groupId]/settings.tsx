import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, UserMinus, Crown, LogOut, Trash2 } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useApi } from '../../../../src/hooks/useApi';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { Card } from '../../../../src/components/ui/Card';
import { Avatar } from '../../../../src/components/ui/Avatar';
import { Badge } from '../../../../src/components/ui/Badge';
import { Button } from '../../../../src/components/ui/Button';
import { LoadingScreen } from '../../../../src/components/ui/LoadingScreen';
import { COLORS } from '../../../../src/utils/constants';
import type { GroupWithMembers } from '../../../../src/types';

export default function GroupSettingsScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { user } = useAuth();
  const { get, post, del } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [group, setGroup] = useState<GroupWithMembers | null>(null);
  const [loading, setLoading] = useState(true);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const fetchGroup = useCallback(async () => {
    const res = await get<GroupWithMembers>(`/api/groups/${groupId}`);
    if (res.success && res.data) setGroup(res.data);
    setLoading(false);
  }, [get, groupId]);

  useEffect(() => { fetchGroup(); }, [fetchGroup]);

  const isAdmin = group?.members?.find((m) => m.userId === user?.id)?.role === 'admin';

  const handleLeave = () => {
    Alert.alert('Leave Group', 'Are you sure you want to leave this group?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave', style: 'destructive', onPress: async () => {
          const res = await post(`/api/groups/${groupId}/leave`);
          if (res.success) {
            Toast.show({ type: 'success', text1: 'Left group' });
            router.replace('/(tabs)/groups');
          } else {
            Toast.show({ type: 'error', text1: res.error || 'Failed' });
          }
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Group', 'This action cannot be undone. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          const res = await del(`/api/groups/${groupId}`);
          if (res.success) {
            Toast.show({ type: 'success', text1: 'Group deleted' });
            router.replace('/(tabs)/groups');
          } else {
            Toast.show({ type: 'error', text1: res.error || 'Failed' });
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen />;
  if (!group) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
            <ArrowLeft size={24} color={fg} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: fg }}>Group Settings</Text>
        </View>

        {/* Group Info */}
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: fg }}>{group.name}</Text>
          {group.description && <Text style={{ fontSize: 14, color: mutedFg, marginTop: 4 }}>{group.description}</Text>}
        </Card>

        {/* Members */}
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: fg, marginBottom: 12 }}>
            Members ({group.members?.length ?? 0})
          </Text>
          {group.members?.map((member) => (
            <View key={member.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
              <Avatar name={member.user?.name ?? 'User'} imageUrl={member.user?.profilePicture} size={36} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: fg }}>{member.user?.name}</Text>
                <Text style={{ fontSize: 12, color: mutedFg }}>{member.user?.email}</Text>
              </View>
              {member.role === 'admin' && <Badge label="Admin" />}
            </View>
          ))}
        </Card>

        {/* Actions */}
        <View style={{ gap: 12 }}>
          <Button title="Leave Group" onPress={handleLeave} variant="outline" fullWidth icon={<LogOut size={18} color={fg} />} />
          {isAdmin && (
            <Button title="Delete Group" onPress={handleDelete} variant="destructive" fullWidth icon={<Trash2 size={18} color="#fff" />} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
