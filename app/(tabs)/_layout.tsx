import React, { useEffect } from 'react';
import { View, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import {
  LayoutDashboard,
  Users,
  Plus,
  UserPlus,
  Menu,
} from 'lucide-react-native';
import { useTheme } from '../../src/contexts/ThemeContext';
import { COLORS } from '../../src/utils/constants';

function AnimatedAddButton({ isDark }: { isDark: boolean }) {
  const glowPulse = useSharedValue(0);

  useEffect(() => {
    glowPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [glowPulse]);

  const glowStyle = useAnimatedStyle(() => ({
    shadowColor: COLORS.indigo,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark
      ? interpolate(glowPulse.value, [0, 1], [0.4, 0.7])
      : interpolate(glowPulse.value, [0, 1], [0.25, 0.45]),
    shadowRadius: isDark
      ? interpolate(glowPulse.value, [0, 1], [10, 20])
      : interpolate(glowPulse.value, [0, 1], [8, 14]),
    elevation: interpolate(glowPulse.value, [0, 1], [6, 14]),
  }));

  return (
    <Animated.View
      style={[
        {
          width: 48,
          height: 48,
          borderRadius: 24,
          marginTop: -20,
          overflow: 'hidden',
        },
        glowStyle,
      ]}
    >
      <LinearGradient
        colors={['#3B82F6', '#6366F1', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Plus size={24} color="#FFFFFF" />
      </LinearGradient>
    </Animated.View>
  );
}

export default function TabLayout() {
  const { isDark } = useTheme();

  const bg = isDark ? COLORS.cardDark : COLORS.card;
  const border = isDark ? COLORS.borderDark : COLORS.border;
  const inactive = isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.indigo,
        tabBarInactiveTintColor: inactive,
        tabBarStyle: {
          backgroundColor: bg,
          borderTopColor: border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: 'Groups',
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: 'Add',
          tabBarIcon: () => <AnimatedAddButton isDark={isDark} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: 'Friends',
          tabBarIcon: ({ color, size }) => <UserPlus size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, size }) => <Menu size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
