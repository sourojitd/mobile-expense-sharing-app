import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  TrendingDown,
  TrendingUp,
  ArrowRightLeft,
  Plus,
  Users,
  Receipt,
  ChevronRight,
} from 'lucide-react-native';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApi } from '../../src/hooks/useApi';
import { Card } from '../../src/components/ui/Card';
import { Avatar } from '../../src/components/ui/Avatar';
import { COLORS } from '../../src/utils/constants';
import { formatCurrency, formatRelativeTime, getGreeting } from '../../src/utils/format';
import type { DashboardSummary } from '../../src/types';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { get } = useApi();
  const router = useRouter();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    const res = await get<DashboardSummary>('/api/dashboard/summary');
    if (res.success && res.data) {
      setData(res.data);
    }
    setLoading(false);
  }, [get]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
    setRefreshing(false);
  };

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const balances = data?.balanceSummary;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.indigo} />}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <View>
            <Text style={{ fontSize: 14, color: mutedFg }}>{getGreeting()}</Text>
            <Text style={{ fontSize: 24, fontWeight: '700', color: fg }}>
              {user?.name?.split(' ')[0] ?? 'User'}
            </Text>
          </View>
          <Avatar name={user?.name ?? 'U'} imageUrl={user?.profilePicture} size={44} />
        </View>

        {/* Balance Cards */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <Card style={{ flex: 1, padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <TrendingDown size={16} color={COLORS.destructive} />
              <Text style={{ fontSize: 12, color: mutedFg }}>You Owe</Text>
            </View>
            <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.destructive }}>
              {formatCurrency(balances?.totalOwed ?? 0, balances?.currency)}
            </Text>
          </Card>
          <Card style={{ flex: 1, padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <TrendingUp size={16} color={COLORS.success} />
              <Text style={{ fontSize: 12, color: mutedFg }}>You're Owed</Text>
            </View>
            <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.success }}>
              {formatCurrency(balances?.totalOwing ?? 0, balances?.currency)}
            </Text>
          </Card>
        </View>

        {/* Net Balance */}
        <Card style={{ marginBottom: 20, padding: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ArrowRightLeft size={18} color={COLORS.indigo} />
              <Text style={{ fontSize: 14, color: mutedFg }}>Net Balance</Text>
            </View>
            <Text
              style={{
                fontSize: 20,
                fontWeight: '700',
                color: (balances?.netBalance ?? 0) >= 0 ? COLORS.success : COLORS.destructive,
              }}
            >
              {formatCurrency(balances?.netBalance ?? 0, balances?.currency)}
            </Text>
          </View>
        </Card>

        {/* Quick Actions */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          {[
            { icon: Plus, label: 'Add Expense', onPress: () => router.push('/(tabs)/expenses/new') },
            { icon: Users, label: 'New Group', onPress: () => router.push('/(tabs)/groups/new') },
            { icon: Receipt, label: 'View All', onPress: () => router.push('/(tabs)/expenses') },
          ].map((action) => (
            <TouchableOpacity
              key={action.label}
              onPress={action.onPress}
              activeOpacity={0.7}
              style={{
                flex: 1,
                backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
                borderRadius: 14,
                padding: 14,
                alignItems: 'center',
                gap: 8,
                borderWidth: 1,
                borderColor: isDark ? COLORS.borderDark : COLORS.border,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: `${COLORS.indigo}15`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <action.icon size={20} color={COLORS.indigo} />
              </View>
              <Text style={{ fontSize: 12, fontWeight: '500', color: fg }}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Expenses */}
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: fg }}>Recent Expenses</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
              <Text style={{ fontSize: 13, color: COLORS.indigo }}>See all</Text>
            </TouchableOpacity>
          </View>
          {data?.recentExpenses && data.recentExpenses.length > 0 ? (
            data.recentExpenses.slice(0, 5).map((expense) => (
              <TouchableOpacity
                key={expense.id}
                activeOpacity={0.7}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: isDark ? COLORS.borderDark : COLORS.border,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{expense.description}</Text>
                  <Text style={{ fontSize: 12, color: mutedFg, marginTop: 2 }}>
                    {expense.payer?.name ?? 'Someone'} paid · {formatRelativeTime(expense.createdAt)}
                  </Text>
                </View>
                <Text style={{ fontSize: 15, fontWeight: '600', color: fg }}>
                  {formatCurrency(expense.amount, expense.currency)}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ fontSize: 14, color: mutedFg, textAlign: 'center', paddingVertical: 20 }}>
              No expenses yet
            </Text>
          )}
        </View>

        {/* Recent Groups */}
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: fg }}>Your Groups</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/groups')}>
              <Text style={{ fontSize: 13, color: COLORS.indigo }}>See all</Text>
            </TouchableOpacity>
          </View>
          {data?.recentGroups && data.recentGroups.length > 0 ? (
            data.recentGroups.map((group) => (
              <TouchableOpacity
                key={group.id}
                activeOpacity={0.7}
                onPress={() => router.push(`/(tabs)/groups/${group.id}` as any)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: isDark ? COLORS.borderDark : COLORS.border,
                }}
              >
                <Avatar name={group.name} size={40} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{group.name}</Text>
                  <Text style={{ fontSize: 12, color: mutedFg }}>
                    {group._count?.members ?? group.members?.length ?? 0} members
                  </Text>
                </View>
                <ChevronRight size={18} color={mutedFg} />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ fontSize: 14, color: mutedFg, textAlign: 'center', paddingVertical: 20 }}>
              No groups yet
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
