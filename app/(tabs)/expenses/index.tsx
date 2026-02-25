import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Receipt } from 'lucide-react-native';
import { useApi } from '../../../src/hooks/useApi';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Button } from '../../../src/components/ui/Button';
import { Badge } from '../../../src/components/ui/Badge';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { COLORS } from '../../../src/utils/constants';
import { formatCurrency, formatDate } from '../../../src/utils/format';
import { EXPENSE_CATEGORY_LABELS } from '../../../src/types';
import type { ExpenseWithDetails, ExpenseCategory } from '../../../src/types';

export default function ExpensesListScreen() {
  const { get } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [expenses, setExpenses] = useState<ExpenseWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchExpenses = useCallback(async () => {
    const res = await get<ExpenseWithDetails[]>('/api/expenses?limit=50');
    if (res.success && res.data) {
      setExpenses(Array.isArray(res.data) ? res.data : []);
    }
    setLoading(false);
  }, [get]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const onRefresh = async () => { setRefreshing(true); await fetchExpenses(); setRefreshing(false); };

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: fg }}>Expenses</Text>
        <Button title="Add" onPress={() => router.push('/(tabs)/expenses/new')} size="sm" icon={<Plus size={16} color="#fff" />} />
      </View>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingTop: 8, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.indigo} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon={<Receipt size={48} color={mutedFg} />}
              title="No expenses yet"
              description="Add your first expense to start tracking."
              actionLabel="Add Expense"
              onAction={() => router.push('/(tabs)/expenses/new')}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push(`/(tabs)/expenses/${item.id}` as any)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 14,
              marginBottom: 8,
              backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: isDark ? COLORS.borderDark : COLORS.border,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: fg }}>{item.description}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <Text style={{ fontSize: 12, color: mutedFg }}>
                  {item.payer?.name ?? 'Someone'} paid
                </Text>
                {item.category && (
                  <Badge
                    label={EXPENSE_CATEGORY_LABELS[item.category as ExpenseCategory] ?? item.category}
                    variant="secondary"
                  />
                )}
              </View>
              <Text style={{ fontSize: 11, color: mutedFg, marginTop: 2 }}>
                {formatDate(item.date)}
                {item.group ? ` · ${item.group.name}` : ''}
              </Text>
            </View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: fg }}>
              {formatCurrency(item.amount, item.currency)}
            </Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
