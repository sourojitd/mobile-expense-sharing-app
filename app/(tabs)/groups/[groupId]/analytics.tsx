import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BarChart3 } from 'lucide-react-native';
import { useApi } from '../../../../src/hooks/useApi';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { Card } from '../../../../src/components/ui/Card';
import { LoadingScreen } from '../../../../src/components/ui/LoadingScreen';
import { COLORS } from '../../../../src/utils/constants';
import { formatCurrency } from '../../../../src/utils/format';

interface GroupAnalytics {
  totalExpenses: number;
  totalAmount: number;
  currency: string;
  categoryBreakdown: Record<string, number>;
  memberSpending: Array<{ userId: string; name: string; amount: number }>;
}

export default function GroupAnalyticsScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { get } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [data, setData] = useState<GroupAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const fetchAnalytics = useCallback(async () => {
    const res = await get<GroupAnalytics>(`/api/groups/${groupId}/analytics`);
    if (res.success && res.data) setData(res.data);
    setLoading(false);
  }, [get, groupId]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
            <ArrowLeft size={24} color={fg} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: fg }}>Analytics</Text>
        </View>

        {/* Summary */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
          <Card style={{ flex: 1, padding: 14, alignItems: 'center' }}>
            <Text style={{ fontSize: 12, color: mutedFg }}>Total Spent</Text>
            <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.indigo, marginTop: 4 }}>
              {formatCurrency(data?.totalAmount ?? 0, data?.currency)}
            </Text>
          </Card>
          <Card style={{ flex: 1, padding: 14, alignItems: 'center' }}>
            <Text style={{ fontSize: 12, color: mutedFg }}>Expenses</Text>
            <Text style={{ fontSize: 20, fontWeight: '700', color: fg, marginTop: 4 }}>
              {data?.totalExpenses ?? 0}
            </Text>
          </Card>
        </View>

        {/* Category Breakdown */}
        {data?.categoryBreakdown && Object.keys(data.categoryBreakdown).length > 0 && (
          <Card style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: fg, marginBottom: 12 }}>By Category</Text>
            {Object.entries(data.categoryBreakdown)
              .sort(([, a], [, b]) => b - a)
              .map(([cat, amount]) => {
                const total = data.totalAmount || 1;
                const pct = (amount / total) * 100;
                return (
                  <View key={cat} style={{ marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text style={{ fontSize: 13, fontWeight: '500', color: fg, textTransform: 'capitalize' }}>{cat}</Text>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: fg }}>{formatCurrency(amount, data.currency)}</Text>
                    </View>
                    <View style={{ height: 6, borderRadius: 3, backgroundColor: isDark ? COLORS.mutedDark : COLORS.muted }}>
                      <View style={{ height: 6, borderRadius: 3, backgroundColor: COLORS.indigo, width: `${Math.min(pct, 100)}%` }} />
                    </View>
                  </View>
                );
              })}
          </Card>
        )}

        {/* Member Spending */}
        {data?.memberSpending && data.memberSpending.length > 0 && (
          <Card>
            <Text style={{ fontSize: 16, fontWeight: '600', color: fg, marginBottom: 12 }}>Member Spending</Text>
            {data.memberSpending.map((member) => (
              <View key={member.userId} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
                <Text style={{ fontSize: 14, color: fg }}>{member.name}</Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: fg }}>{formatCurrency(member.amount, data.currency)}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
