import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Users, ChevronRight } from 'lucide-react-native';
import { useApi } from '../../../src/hooks/useApi';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Avatar } from '../../../src/components/ui/Avatar';
import { Button } from '../../../src/components/ui/Button';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { COLORS } from '../../../src/utils/constants';
import type { GroupWithMembers } from '../../../src/types';

export default function GroupsListScreen() {
  const { get } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [groups, setGroups] = useState<GroupWithMembers[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchGroups = useCallback(async () => {
    const res = await get<GroupWithMembers[]>('/api/groups');
    if (res.success && res.data) {
      setGroups(Array.isArray(res.data) ? res.data : []);
    }
    setLoading(false);
  }, [get]);

  useEffect(() => { fetchGroups(); }, [fetchGroups]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchGroups();
    setRefreshing(false);
  };

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: fg }}>Groups</Text>
        <Button title="New" onPress={() => router.push('/(tabs)/groups/new')} size="sm" icon={<Plus size={16} color="#fff" />} />
      </View>

      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingTop: 8, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.indigo} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon={<Users size={48} color={mutedFg} />}
              title="No groups yet"
              description="Create a group to start splitting expenses with friends."
              actionLabel="Create Group"
              onAction={() => router.push('/(tabs)/groups/new')}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push(`/(tabs)/groups/${item.id}` as any)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 16,
              marginBottom: 10,
              backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: isDark ? COLORS.borderDark : COLORS.border,
            }}
          >
            <Avatar name={item.name} size={44} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: fg }}>{item.name}</Text>
              <Text style={{ fontSize: 13, color: mutedFg, marginTop: 2 }}>
                {item._count?.members ?? item.members?.length ?? 0} members
              </Text>
            </View>
            <ChevronRight size={20} color={mutedFg} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
