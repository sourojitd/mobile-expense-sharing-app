import React, { useEffect } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';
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
  Check,
} from 'lucide-react-native';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Avatar } from '../../src/components/ui/Avatar';
import { COLORS } from '../../src/utils/constants';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function ThemeOptionButton({
  icon: Icon,
  label,
  isActive,
  onPress,
  isDark,
}: {
  icon: typeof Sun;
  label: string;
  isActive: boolean;
  onPress: () => void;
  isDark: boolean;
}) {
  const scale = useSharedValue(1);
  const activeProgress = useSharedValue(isActive ? 1 : 0);
  const checkScale = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    activeProgress.value = withSpring(isActive ? 1 : 0, { damping: 15, stiffness: 120 });
    checkScale.value = withSpring(isActive ? 1 : 0, { damping: 12, stiffness: 180 });
  }, [isActive, activeProgress, checkScale]);

  const containerStyle = useAnimatedStyle(() => {
    const bgColor = interpolateColor(
      activeProgress.value,
      [0, 1],
      [isDark ? COLORS.mutedDark : COLORS.muted, 'transparent']
    );
    return {
      transform: [{ scale: scale.value }],
      backgroundColor: bgColor,
      borderWidth: interpolate(activeProgress.value, [0, 1], [0, 2]),
      borderColor: COLORS.indigo,
    };
  });

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const mutedFg = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.95, { damping: 15, stiffness: 200 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 15, stiffness: 200 }); }}
      activeOpacity={1}
      style={[
        {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: 14,
          borderRadius: 12,
          position: 'relative',
          overflow: 'hidden',
        },
        containerStyle,
      ]}
    >
      {isActive && (
        <LinearGradient
          colors={['rgba(99,102,241,0.15)', 'rgba(59,130,246,0.08)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: 12,
          }}
        />
      )}
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: isActive
            ? `${COLORS.indigo}20`
            : isDark ? `${COLORS.mutedForegroundDark}15` : `${COLORS.mutedForeground}15`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={18} color={isActive ? COLORS.indigo : mutedFg} />
      </View>
      <Text
        style={{
          fontSize: 12,
          fontWeight: isActive ? '700' : '500',
          color: isActive ? (isDark ? COLORS.foregroundDark : COLORS.foreground) : mutedFg,
        }}
      >
        {label}
      </Text>
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 6,
            right: 6,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: COLORS.indigo,
            alignItems: 'center',
            justifyContent: 'center',
          },
          checkStyle,
        ]}
      >
        <Check size={10} color="#FFFFFF" strokeWidth={3} />
      </Animated.View>
    </AnimatedTouchable>
  );
}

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
              onPress={() => Toast_placeholder(item.label)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 16,
                borderBottomWidth: index < menuItems.length - 1 ? 1 : 0,
                borderBottomColor: isDark ? COLORS.borderDark : COLORS.border,
              }}
            >
              <LinearGradient
                colors={[`${COLORS.indigo}18`, `${COLORS.primary}10`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <item.icon size={20} color={COLORS.indigo} />
              </LinearGradient>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ fontSize: 15, fontWeight: '500', color: fg }}>{item.label}</Text>
                <Text style={{ fontSize: 12, color: mutedFg }}>{item.subtitle}</Text>
              </View>
              <ChevronRight size={18} color={mutedFg} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Theme Selector */}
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
          <Text style={{ fontSize: 14, fontWeight: '600', color: fg, marginBottom: 14 }}>
            Appearance
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {themeOptions.map((opt, index) => (
              <ThemeOptionButton
                key={opt.mode}
                icon={opt.icon}
                label={opt.label}
                isActive={themeMode === opt.mode}
                onPress={() => setThemeMode(opt.mode)}
                isDark={isDark}
              />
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
