import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import {
  HandCoins,
  Activity,
  RefreshCw,
  Settings,
  Bell,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Smartphone,
} from 'lucide-react-native';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Avatar } from '../../src/components/ui/Avatar';
import { COLORS } from '../../src/utils/constants';

export default function MoreScreen() {
  const { user, logout } = useAuth();
  const { isDark, themeMode, setThemeMode } = useTheme();
  const router = useRouter();

  const fg = isDark ? COLORS.foregroundDark : COLORS.foreground;
  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;
  const bg = isDark ? COLORS.backgroundDark : COLORS.background;

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const menuItems = [
    { icon: HandCoins, label: 'Settle Up', subtitle: 'View balances & record payments', screen: 'settle' },
    { icon: Activity, label: 'Activity', subtitle: 'Recent activity feed', screen: 'activity' },
    { icon: RefreshCw, label: 'Recurring', subtitle: 'Manage recurring expenses', screen: 'recurring' },
    { icon: Bell, label: 'Notifications', subtitle: 'View all notifications', screen: 'notifications' },
    { icon: Settings, label: 'Settings', subtitle: 'Profile, password & preferences', screen: 'settings' },
  ];

  const themeOptions: { mode: 'light' | 'dark' | 'system'; icon: typeof Sun; label: string }[] = [
    { mode: 'light', icon: Sun, label: 'Light' },
    { mode: 'dark', icon: Moon, label: 'Dark' },
    { mode: 'system', icon: Smartphone, label: 'Auto' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: fg, marginBottom: 20 }}>More</Text>

        {/* Profile Card */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: isDark ? COLORS.borderDark : COLORS.border,
            marginBottom: 20,
          }}
        >
          <Avatar name={user?.name ?? 'User'} imageUrl={user?.profilePicture} size={50} />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: fg }}>{user?.name}</Text>
            <Text style={{ fontSize: 13, color: mutedFg }}>{user?.email}</Text>
          </View>
          <ChevronRight size={20} color={mutedFg} />
        </TouchableOpacity>

        {/* Menu Items */}
        <View
          style={{
            backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: isDark ? COLORS.borderDark : COLORS.border,
            marginBottom: 20,
            overflow: 'hidden',
          }}
        >
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.screen}
              activeOpacity={0.7}
              onPress={() => {
                // These are placeholder navigations — screens to be built
                Toast_placeholder(item.label);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 16,
                borderBottomWidth: index < menuItems.length - 1 ? 1 : 0,
                borderBottomColor: isDark ? COLORS.borderDark : COLORS.border,
              }}
            >
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: `${COLORS.indigo}12`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <item.icon size={20} color={COLORS.indigo} />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{item.label}</Text>
                <Text style={{ fontSize: 12, color: mutedFg }}>{item.subtitle}</Text>
              </View>
              <ChevronRight size={18} color={mutedFg} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Theme Toggle */}
        <View
          style={{
            backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: isDark ? COLORS.borderDark : COLORS.border,
            padding: 16,
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '600', color: fg, marginBottom: 12 }}>Theme</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {themeOptions.map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                onPress={() => setThemeMode(opt.mode)}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 10,
                  borderRadius: 10,
                  backgroundColor: themeMode === opt.mode ? COLORS.indigo : (isDark ? COLORS.mutedDark : COLORS.muted),
                }}
              >
                <opt.icon size={16} color={themeMode === opt.mode ? '#fff' : mutedFg} />
                <Text style={{ fontSize: 13, fontWeight: '500', color: themeMode === opt.mode ? '#fff' : mutedFg }}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: 16,
            backgroundColor: `${COLORS.destructive}10`,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: `${COLORS.destructive}20`,
          }}
        >
          <LogOut size={20} color={COLORS.destructive} />
          <Text style={{ fontSize: 15, fontWeight: '600', color: COLORS.destructive }}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// Temporary placeholder until sub-screens are built
function Toast_placeholder(screen: string) {
  // Will be replaced with actual navigation
}
