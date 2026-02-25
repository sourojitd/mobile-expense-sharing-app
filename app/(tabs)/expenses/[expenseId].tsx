import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useApi } from '../../../src/hooks/useApi';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Card } from '../../../src/components/ui/Card';
import { Avatar } from '../../../src/components/ui/Avatar';
import { Badge } from '../../../src/components/ui/Badge';
import { LoadingScreen } from '../../../src/components/ui/LoadingScreen';
import { COLORS } from '../../../src/utils/constants';
import { formatCurrency, formatDate } from '../../../src/utils/format';
import { EXPENSE_CATEGORY_LABELS } from '../../../src/types';
import type { ExpenseWithDetails, ExpenseCategory } from '../../../src/types';

export default function ExpenseDetailScreen() {
  const { expenseId } = useLocalSearchParams<{ expenseId: string }>();
  const { get } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();
  const [expense, setExpense] = useState<ExpenseWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchExpense = useCallback(async () => {
    const res = await get<ExpenseWithDetails>(`/api/expenses/${expenseId}`);
    if (res.success && res.data) setExpense(res.data);
    setLoading(false);
  }, [get, expenseId]);

  useEffect(() => { fetchExpense(); }, [fetchExpense]);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  if (loading) return <LoadingScreen />;
  if (!expense) return <SafeAreaView style={{ flex: 1, backgroundColor: bg }}><Text style={{ color: fg, textAlign: 'center', marginTop: 40 }}>Expense not found</Text></SafeAreaView>;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <ArrowLeft size={24} color={fg} />
        </TouchableOpacity>

        {/* Header */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: fg }}>{expense.description}</Text>
          <Text style={{ fontSize: 32, fontWeight: '700', color: COLORS.indigo, marginTop: 8 }}>
            {formatCurrency(expense.amount, expense.currency)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Badge label={formatDate(expense.date)} variant="secondary" />
            {expense.category && (
              <Badge label={EXPENSE_CATEGORY_LABELS[expense.category as ExpenseCategory] ?? expense.category} />
            )}
          </View>
        </View>

        {/* Paid by */}
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 13, color: mutedFg, marginBottom: 8 }}>Paid by</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Avatar name={expense.payer?.name ?? 'User'} imageUrl={expense.payer?.profilePicture} size={36} />
            <Text style={{ marginLeft: 10, fontSize: 15, fontWeight: '600', color: fg }}>
              {expense.payer?.name ?? expense.payer?.email}
            </Text>
          </View>
        </Card>

        {/* Group */}
        {expense.group && (
          <Card style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 13, color: mutedFg, marginBottom: 4 }}>Group</Text>
            <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{expense.group.name}</Text>
          </Card>
        )}

        {/* Splits */}
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: fg, marginBottom: 12 }}>Split Details</Text>
          {expense.splits?.map((split) => (
            <View
              key={split.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: isDark ? COLORS.borderDark : COLORS.border,
              }}
            >
              <Avatar name={split.user?.name ?? 'User'} imageUrl={split.user?.profilePicture} size={32} />
              <Text style={{ flex: 1, marginLeft: 10, fontSize: 14, color: fg }}>
                {split.user?.name ?? split.user?.email}
              </Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: fg }}>
                {formatCurrency(split.amount, expense.currency)}
              </Text>
              {split.settled && (
                <View style={{ marginLeft: 8 }}>
                  <Badge label="Settled" variant="success" />
                </View>
              )}
            </View>
          ))}
        </Card>

        {/* Notes */}
        {expense.notes && (
          <Card>
            <Text style={{ fontSize: 13, color: mutedFg, marginBottom: 4 }}>Notes</Text>
            <Text style={{ fontSize: 14, color: fg }}>{expense.notes}</Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
