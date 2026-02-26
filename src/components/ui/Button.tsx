import React, { useEffect, useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  interpolate,
} from 'react-native-reanimated';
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

const GRADIENT_CONFIGS: Record<string, { colors: [string, string, ...string[]]; start: { x: number; y: number }; end: { x: number; y: number } }> = {
  default: {
    colors: ['#3B82F6', '#6366F1'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  destructive: {
    colors: ['#EF4444', '#DC2626', '#B91C1C'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  success: {
    colors: ['#22C55E', '#16A34A', '#15803D'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
};

const GLOW_COLORS: Record<string, string> = {
  default: COLORS.indigo,
  destructive: COLORS.destructive,
  success: COLORS.success,
};

function isGradientVariant(variant: ButtonVariant): variant is 'default' | 'destructive' | 'success' {
  return variant === 'default' || variant === 'destructive' || variant === 'success';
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

  // Shine animation value
  const shineProgress = useSharedValue(-1);

  const triggerShine = useCallback(() => {
    shineProgress.value = -1;
    shineProgress.value = withTiming(2, {
      duration: 750,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [shineProgress]);

  // Pulse glow for dark mode gradient buttons
  const glowPulse = useSharedValue(0);

  useEffect(() => {
    if (isDark && isGradientVariant(variant) && !disabled) {
      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      glowPulse.value = withTiming(0, { duration: 300 });
    }
  }, [isDark, variant, disabled, glowPulse]);

  const shineAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(shineProgress.value, [-1, 2], [-200, 400]) },
      { skewX: '-15deg' },
    ],
    opacity: interpolate(
      shineProgress.value,
      [-1, 0, 0.5, 1.5, 2],
      [0, 0.3, 0.5, 0.3, 0]
    ),
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => {
    const glowColor = GLOW_COLORS[variant] || COLORS.indigo;
    const intensity = interpolate(glowPulse.value, [0, 1], [0.25, 0.5]);
    return {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: intensity,
      shadowRadius: interpolate(glowPulse.value, [0, 1], [8, 16]),
      elevation: interpolate(glowPulse.value, [0, 1], [4, 12]),
    };
  });

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return { height: 34, paddingHorizontal: 12, borderRadius: 10 };
      case 'lg':
        return { height: 44, paddingHorizontal: 24, borderRadius: 12 };
      case 'xl':
        return { height: 50, paddingHorizontal: 32, borderRadius: 14 };
      default:
        return { height: 40, paddingHorizontal: 16, borderRadius: 10 };
    }
  };

  const getContainerStyle = (): ViewStyle => {
    const sizeStyle = getSizeStyle();
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      ...sizeStyle,
      ...(fullWidth && { width: '100%' }),
    };

    switch (variant) {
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
      case 'secondary':
        base.color = isDark ? COLORS.foregroundDark : COLORS.foreground;
        break;
      default:
        base.color = '#FFFFFF';
    }

    return base;
  };

  const renderContent = () => (
    <>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? COLORS.indigo : '#fff'}
        />
      ) : (
        <>
          {icon}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </>
  );

  const handlePress = () => {
    if (isGradientVariant(variant)) {
      triggerShine();
    }
    onPress();
  };

  // Gradient variant rendering
  if (isGradientVariant(variant)) {
    const gradientConfig = GRADIENT_CONFIGS[variant];
    const sizeStyle = getSizeStyle();

    return (
      <Animated.View
        style={[
          isDark && !disabled ? glowAnimatedStyle : undefined,
          fullWidth ? { width: '100%' } : undefined,
          style,
        ]}
      >
        <TouchableOpacity
          onPress={handlePress}
          disabled={disabled || loading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={gradientConfig.colors}
            start={gradientConfig.start}
            end={gradientConfig.end}
            style={[
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                overflow: 'hidden',
                ...sizeStyle,
              } as ViewStyle,
              (disabled || loading) && { opacity: 0.5 },
            ]}
          >
            {renderContent()}
            {/* Shine sweep overlay */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: 80,
                  height: '100%',
                  backgroundColor: 'rgba(255,255,255,0.25)',
                },
                shineAnimatedStyle,
              ]}
            />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // Non-gradient variant rendering
  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[getContainerStyle(), style]}
    >
      {renderContent()}
    </TouchableOpacity>
  );
}
