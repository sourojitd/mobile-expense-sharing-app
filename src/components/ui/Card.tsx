import React from 'react';
import { View, Text, type ViewStyle } from 'react-native';
import { COLORS } from '../../utils/constants';
import { useTheme } from '../../contexts/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: isDark ? COLORS.borderDark : COLORS.border,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
}

export function CardHeader({ title, subtitle }: CardHeaderProps) {
  const { isDark } = useTheme();

  return (
    <View style={{ marginBottom: 12 }}>
      <Text
        style={{
          fontSize: 18,
          fontWeight: '600',
          color: isDark ? COLORS.foregroundDark : COLORS.foreground,
        }}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          style={{
            fontSize: 14,
            color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
            marginTop: 2,
          }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}
