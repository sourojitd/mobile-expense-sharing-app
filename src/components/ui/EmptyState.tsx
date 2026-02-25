import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '../../utils/constants';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  const { isDark } = useTheme();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      {icon && <View style={{ marginBottom: 16 }}>{icon}</View>}
      <Text
        style={{
          fontSize: 18,
          fontWeight: '600',
          color: isDark ? COLORS.foregroundDark : COLORS.foreground,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      {description && (
        <Text
          style={{
            fontSize: 14,
            color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
            textAlign: 'center',
            marginTop: 8,
            lineHeight: 20,
          }}
        >
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <View style={{ marginTop: 20 }}>
          <Button title={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
}
