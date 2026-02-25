import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '../../utils/constants';
import { useTheme } from '../../contexts/ThemeContext';

type BadgeVariant = 'default' | 'success' | 'destructive' | 'warning' | 'secondary';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const VARIANT_COLORS: Record<BadgeVariant, { bg: string; text: string }> = {
  default: { bg: `${COLORS.indigo}20`, text: COLORS.indigo },
  success: { bg: `${COLORS.success}20`, text: COLORS.success },
  destructive: { bg: `${COLORS.destructive}20`, text: COLORS.destructive },
  warning: { bg: `${COLORS.warning}20`, text: COLORS.warning },
  secondary: { bg: COLORS.muted, text: COLORS.mutedForeground },
};

export function Badge({ label, variant = 'default' }: BadgeProps) {
  const colors = VARIANT_COLORS[variant];

  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 100,
        backgroundColor: colors.bg,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: '500', color: colors.text }}>
        {label}
      </Text>
    </View>
  );
}
