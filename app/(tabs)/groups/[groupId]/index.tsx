import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MessageCircle, Receipt, BarChart3, Settings, ChevronRight } from 'lucide-react-native';
import { useApi } from '../../../../src/hooks/useApi';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { Card } from '../../../../src/components/ui/Card';
import { Avatar } from '../../../../src/components/ui/Avatar';
import { Badge } from '../../../../src/components/ui/Badge';
import { LoadingScreen } from '../../../../src/components/ui/LoadingScreen';
import { COLORS } from '../../../../src/utils/constants';
import { formatCurrency } from '../../../../src/utils/format';
import type { GroupWithMembers, BalanceSummary, SimplifiedDebt } from '../../../../src/types';

export default function GroupDetailScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { get } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [group, setGroup] = useState<GroupWithMembers | null>(null);
  const [balances, setBalances] = useState<BalanceSummary | null>(null);
  const [debts, setDebts] = useState<SimplifiedDebt[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const [groupRes, balanceRes, debtRes] = await Promise.all([
      get<GroupWithMembers>(`/api/groups/${groupId}`),
      get<BalanceSummary>(`/api/balances/group/${groupId}`),
      get<SimplifiedDebt[]>(`/api/balances/simplify/${groupId}`),
    ]);
    if (groupRes.success && groupRes.data) setGroup(groupRes.data);
    if (balanceRes.success && balanceRes.data) setBalances(balanceRes.data);
    if (debtRes.success && debtRes.data) setDebts(Array.isArray(debtRes.data) ? debtRes.data : []);
    setLoading(false);
  }, [get, groupId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  if (loading) return <LoadingScreen />;
  if (!group) return <SafeAreaView style={{ flex: 1, backgroundColor: bg }}><Text style={{ color: fg, textAlign: 'center', marginTop: 40 }}>Group not found</Text></SafeAreaView>;

  const navItems = [
    { icon: Receipt, label: 'Expenses', route: `/(tabs)/groups/${groupId}/expenses` },
    { icon: MessageCircle, label: 'Chat', route: `/(tabs)/groups/${groupId}/chat` },
    { icon: BarChart3, label: 'Analytics', route: `/(tabs)/groups/${groupId}/analytics` },
    { icon: Settings, label: 'Settings', route: `/(tabs)/groups/${groupId}/settings` },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.indigo} />}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
            <ArrowLeft size={24} color={fg} />
          </TouchableOpacity>
          <Avatar name={group.name} size={44} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: '700', color: fg }}>{group.name}</Text>
            <Text style={{ fontSize: 13, color: mutedFg }}>{group.members?.length ?? 0} members</Text>
          </View>
        </View>

        {/* Navigation Buttons */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          {navItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              activeOpacity={0.7}
              onPress={() => router.push(item.route as any)}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 6,
                padding: 12,
                backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: isDark ? COLORS.borderDark : COLORS.border,
              }}
            >
              <item.icon size={20} color={COLORS.indigo} />
              <Text style={{ fontSize: 11, fontWeight: '500', color: mutedFg }}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Members */}
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: fg, marginBottom: 12 }}>Members</Text>
          {group.members?.map((member) => (
            <View key={member.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
              <Avatar name={member.user?.name ?? 'User'} imageUrl={member.user?.profilePicture} size={36} />
              <Text style={{ flex: 1, marginLeft: 10, fontSize: 14, fontWeight: '500', color: fg }}>
                {member.user?.name ?? member.user?.email}
              </Text>
              {member.role === 'admin' && <Badge label="Admin" variant="default" />}
            </View>
          ))}
        </Card>

        {/* Simplified Debts */}
        {debts.length > 0 && (
          <Card>
            <Text style={{ fontSize: 16, fontWeight: '600', color: fg, marginBottom: 12 }}>Settle Up</Text>
            {debts.map((debt, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                <Text style={{ flex: 1, fontSize: 14, color: fg }}>
                  <Text style={{ fontWeight: '600' }}>{debt.from.name}</Text>
                  {' owes '}
                  <Text style={{ fontWeight: '600' }}>{debt.to.name}</Text>
                </Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.destructive }}>
                  {formatCurrency(debt.amount, debt.currency)}
                </Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
