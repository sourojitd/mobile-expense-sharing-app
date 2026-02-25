import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Receipt } from 'lucide-react-native';
import { useApi } from '../../../../src/hooks/useApi';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { EmptyState } from '../../../../src/components/ui/EmptyState';
import { COLORS } from '../../../../src/utils/constants';
import { formatCurrency, formatDate } from '../../../../src/utils/format';
import type { ExpenseWithDetails } from '../../../../src/types';

export default function GroupExpensesScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { get } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [expenses, setExpenses] = useState<ExpenseWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const fetch = useCallback(async () => {
    const res = await get<ExpenseWithDetails[]>(`/api/expenses?groupId=${groupId}&limit=50`);
    if (res.success && res.data) setExpenses(Array.isArray(res.data) ? res.data : []);
    setLoading(false);
  }, [get, groupId]);

  useEffect(() => { fetch(); }, [fetch]);
  const onRefresh = async () => { setRefreshing(true); await fetch(); setRefreshing(false); };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <ArrowLeft size={24} color={fg} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: '700', color: fg }}>Group Expenses</Text>
      </View>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.indigo} />}
        ListEmptyComponent={!loading ? <EmptyState icon={<Receipt size={48} color={mutedFg} />} title="No expenses" description="No expenses in this group yet." /> : null}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.7}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: isDark ? COLORS.borderDark : COLORS.border }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{item.description}</Text>
              <Text style={{ fontSize: 12, color: mutedFg, marginTop: 2 }}>
                {item.payer?.name} paid · {formatDate(item.date)}
              </Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '600', color: fg }}>{formatCurrency(item.amount, item.currency)}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
