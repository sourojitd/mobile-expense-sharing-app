import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { COLORS } from '../../utils/constants';
import { useTheme } from '../../contexts/ThemeContext';

type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'success';
type ButtonSize = 'sm' | 'default' | 'lg' | 'xl';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'default',
  size = 'default',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  fullWidth = false,
}: ButtonProps) {
  const { isDark } = useTheme();

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      gap: 8,
      ...(fullWidth && { width: '100%' }),
    };

    // Size
    switch (size) {
      case 'sm':
        Object.assign(base, { height: 34, paddingHorizontal: 12 });
        break;
      case 'lg':
        Object.assign(base, { height: 44, paddingHorizontal: 24 });
        break;
      case 'xl':
        Object.assign(base, { height: 50, paddingHorizontal: 32, borderRadius: 14 });
        break;
      default:
        Object.assign(base, { height: 40, paddingHorizontal: 16 });
    }

    // Variant
    switch (variant) {
      case 'destructive':
        Object.assign(base, { backgroundColor: COLORS.destructive });
        break;
      case 'success':
        Object.assign(base, { backgroundColor: COLORS.success });
        break;
      case 'outline':
        Object.assign(base, {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: isDark ? COLORS.borderDark : COLORS.border,
        });
        break;
      case 'secondary':
        Object.assign(base, {
          backgroundColor: isDark ? COLORS.mutedDark : COLORS.muted,
        });
        break;
      case 'ghost':
        Object.assign(base, { backgroundColor: 'transparent' });
        break;
      default:
        Object.assign(base, { backgroundColor: COLORS.indigo });
    }

    if (disabled || loading) {
      base.opacity = 0.5;
    }

    return base;
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontWeight: '600',
      fontSize: size === 'sm' ? 13 : size === 'xl' ? 16 : 14,
    };

    switch (variant) {
      case 'outline':
      case 'ghost':
        base.color = isDark ? COLORS.foregroundDark : COLORS.foreground;
        break;
      case 'secondary':
        base.color = isDark ? COLORS.foregroundDark : COLORS.foreground;
        break;
      default:
        base.color = '#FFFFFF';
    }

    return base;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[getContainerStyle(), style]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'outline' || variant === 'ghost' ? COLORS.indigo : '#fff'} />
      ) : (
        <>
          {icon}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
