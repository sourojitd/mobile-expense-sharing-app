import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Camera } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../../src/contexts/AuthContext';
import { useApi } from '../../../src/hooks/useApi';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Input } from '../../../src/components/ui/Input';
import { Button } from '../../../src/components/ui/Button';
import { COLORS } from '../../../src/utils/constants';
import { SplitType, ExpenseCategory, EXPENSE_CATEGORY_LABELS } from '../../../src/types';
import type { GroupWithMembers } from '../../../src/types';

export default function CreateExpenseScreen() {
  const { user } = useAuth();
  const { get, post } = useApi();
  const { isDark } = useTheme();
  const router = useRouter();

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.OTHER);
  const [splitType, setSplitType] = useState<SplitType>(SplitType.EQUAL);
  const [notes, setNotes] = useState('');
  const [groups, setGroups] = useState<GroupWithMembers[]>([]);
  const [loading, setLoading] = useState(false);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  useEffect(() => {
    get<GroupWithMembers[]>('/api/groups').then((res) => {
      if (res.success && res.data) {
        setGroups(Array.isArray(res.data) ? res.data : []);
      }
    });
  }, [get]);

  const selectedGroupData = groups.find((g) => g.id === selectedGroup);
  const participants = selectedGroupData?.members?.map((m) => m.userId) ?? [];

  const handleCreate = async () => {
    if (!description.trim()) {
      Toast.show({ type: 'error', text1: 'Description is required' });
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Toast.show({ type: 'error', text1: 'Enter a valid amount' });
      return;
    }
    if (!user) return;

    const splitUsers = participants.length > 0 ? participants : [user.id];
    const splits = splitUsers.map((userId) => ({
      userId,
      amount: numAmount / splitUsers.length,
    }));

    setLoading(true);
    try {
      const res = await post('/api/expenses', {
        description: description.trim(),
        amount: numAmount,
        currency: user.preferredCurrency ?? 'USD',
        date: new Date().toISOString(),
        paidBy: user.id,
        groupId: selectedGroup || undefined,
        category,
        notes: notes.trim() || undefined,
        splits,
      });
      if (res.success) {
        Toast.show({ type: 'success', text1: 'Expense added!' });
        router.back();
      } else {
        Toast.show({ type: 'error', text1: res.error || 'Failed to add expense' });
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to add expense' });
    } finally {
      setLoading(false);
    }
  };

  const categories = Object.values(ExpenseCategory);
  const splitTypes = Object.values(SplitType);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
            <ArrowLeft size={24} color={fg} />
          </TouchableOpacity>

          <Text style={{ fontSize: 24, fontWeight: '700', color: fg, marginBottom: 24 }}>Add Expense</Text>

          {/* Description */}
          <Input label="Description" placeholder="What's this for?" value={description} onChangeText={setDescription} />

          {/* Amount */}
          <View style={{ marginTop: 16 }}>
            <Input
              label="Amount"
              placeholder="0.00"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
            />
          </View>

          {/* Group Selection */}
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: fg, marginBottom: 8 }}>Group (optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
              <TouchableOpacity
                onPress={() => setSelectedGroup(null)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 8,
                  backgroundColor: !selectedGroup ? COLORS.indigo : (isDark ? COLORS.mutedDark : COLORS.muted),
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '500', color: !selectedGroup ? '#fff' : mutedFg }}>
                  No group
                </Text>
              </TouchableOpacity>
              {groups.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  onPress={() => setSelectedGroup(g.id)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 20,
                    marginRight: 8,
                    backgroundColor: selectedGroup === g.id ? COLORS.indigo : (isDark ? COLORS.mutedDark : COLORS.muted),
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '500', color: selectedGroup === g.id ? '#fff' : mutedFg }}>
                    {g.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Category */}
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: fg, marginBottom: 8 }}>Category</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    backgroundColor: category === cat ? COLORS.indigo : (isDark ? COLORS.mutedDark : COLORS.muted),
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '500', color: category === cat ? '#fff' : mutedFg }}>
                    {EXPENSE_CATEGORY_LABELS[cat]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Split Type */}
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: fg, marginBottom: 8 }}>Split Type</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {splitTypes.map((st) => (
                <TouchableOpacity
                  key={st}
                  onPress={() => setSplitType(st)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    alignItems: 'center',
                    backgroundColor: splitType === st ? COLORS.indigo : (isDark ? COLORS.mutedDark : COLORS.muted),
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: splitType === st ? '#fff' : mutedFg, textTransform: 'capitalize' }}>
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notes */}
          <View style={{ marginTop: 16 }}>
            <Input
              label="Notes (optional)"
              placeholder="Any additional details..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={2}
              style={{ height: 60, textAlignVertical: 'top', paddingTop: 12 }}
            />
          </View>

          {/* Submit */}
          <View style={{ marginTop: 32 }}>
            <Button title="Add Expense" onPress={handleCreate} loading={loading} fullWidth size="lg" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
