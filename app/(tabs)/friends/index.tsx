import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { Search, UserPlus, UserCheck, Clock, X, Check } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useApi } from '../../../src/hooks/useApi';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Avatar } from '../../../src/components/ui/Avatar';
import { Button } from '../../../src/components/ui/Button';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { COLORS } from '../../../src/utils/constants';
import type { Friend, FriendRequest, User } from '../../../src/types';

type Tab = 'friends' | 'requests' | 'search';

export default function FriendsScreen() {
  const { get, post, put } = useApi();
  const { isDark } = useTheme();
  const [tab, setTab] = useState<Tab>('friends');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const fetchFriends = useCallback(async () => {
    const [friendsRes, requestsRes] = await Promise.all([
      get<Friend[]>('/api/friends'),
      get<FriendRequest[]>('/api/friends/requests'),
    ]);
    if (friendsRes.success && friendsRes.data) setFriends(Array.isArray(friendsRes.data) ? friendsRes.data : []);
    if (requestsRes.success && requestsRes.data) setRequests(Array.isArray(requestsRes.data) ? requestsRes.data : []);
    setLoading(false);
  }, [get]);

  useEffect(() => { fetchFriends(); }, [fetchFriends]);

  const onRefresh = async () => { setRefreshing(true); await fetchFriends(); setRefreshing(false); };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    const res = await get<User[]>(`/api/friends/search?q=${encodeURIComponent(searchQuery.trim())}`);
    if (res.success && res.data) setSearchResults(Array.isArray(res.data) ? res.data : []);
  };

  const sendRequest = async (userId: string) => {
    const res = await post('/api/friends/requests', { receiverId: userId });
    if (res.success) {
      Toast.show({ type: 'success', text1: 'Friend request sent!' });
    } else {
      Toast.show({ type: 'error', text1: res.error || 'Failed to send request' });
    }
  };

  const respondRequest = async (requestId: string, status: 'ACCEPTED' | 'REJECTED') => {
    const res = await put(`/api/friends/requests/${requestId}`, { status });
    if (res.success) {
      Toast.show({ type: 'success', text1: status === 'ACCEPTED' ? 'Friend added!' : 'Request declined' });
      fetchFriends();
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'friends', label: 'Friends' },
    { key: 'requests', label: `Requests${requests.length > 0 ? ` (${requests.length})` : ''}` },
    { key: 'search', label: 'Search' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <Text style={{ fontSize: 24, fontWeight: '700', color: fg, padding: 16, paddingBottom: 8 }}>Friends</Text>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 }}>
        {tabs.map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => setTab(t.key)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: tab === t.key ? COLORS.indigo : (isDark ? COLORS.mutedDark : COLORS.muted),
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: tab === t.key ? '#fff' : mutedFg }}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search Bar */}
      {tab === 'search' && (
        <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: isDark ? COLORS.cardDark : COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: isDark ? COLORS.borderDark : COLORS.border, paddingHorizontal: 12 }}>
              <Search size={18} color={mutedFg} />
              <TextInput
                placeholder="Search by name or email..."
                placeholderTextColor={mutedFg}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
                style={{ flex: 1, height: 40, marginLeft: 8, fontSize: 14, color: fg }}
              />
            </View>
            <Button title="Go" onPress={handleSearch} size="sm" />
          </View>
        </View>
      )}

      {/* Content */}
      {tab === 'friends' && (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.indigo} />}
          ListEmptyComponent={!loading ? <EmptyState icon={<UserPlus size={48} color={mutedFg} />} title="No friends yet" description="Search for users to add them as friends." /> : null}
          renderItem={({ item }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: isDark ? COLORS.borderDark : COLORS.border }}>
              <Avatar name={item.name} imageUrl={item.profilePicture} size={40} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: mutedFg }}>{item.email}</Text>
              </View>
            </View>
          )}
        />
      )}

      {tab === 'requests' && (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={<EmptyState icon={<Clock size={48} color={mutedFg} />} title="No pending requests" />}
          renderItem={({ item }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: isDark ? COLORS.borderDark : COLORS.border }}>
              <Avatar name={item.sender?.name ?? 'User'} size={40} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{item.sender?.name}</Text>
                <Text style={{ fontSize: 12, color: mutedFg }}>{item.sender?.email}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity onPress={() => respondRequest(item.id, 'ACCEPTED')} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: `${COLORS.success}20`, alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={18} color={COLORS.success} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => respondRequest(item.id, 'REJECTED')} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: `${COLORS.destructive}20`, alignItems: 'center', justifyContent: 'center' }}>
                  <X size={18} color={COLORS.destructive} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {tab === 'search' && (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={<EmptyState icon={<Search size={48} color={mutedFg} />} title="Search for users" description="Find friends by name or email address." />}
          renderItem={({ item }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: isDark ? COLORS.borderDark : COLORS.border }}>
              <Avatar name={item.name} imageUrl={item.profilePicture} size={40} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: mutedFg }}>{item.email}</Text>
              </View>
              <TouchableOpacity onPress={() => sendRequest(item.id)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: `${COLORS.indigo}20`, alignItems: 'center', justifyContent: 'center' }}>
                <UserPlus size={18} color={COLORS.indigo} />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
