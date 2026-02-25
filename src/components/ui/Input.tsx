import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, type TextInputProps, type ViewStyle } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { COLORS } from '../../utils/constants';
import { useTheme } from '../../contexts/ThemeContext';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export function Input({ label, error, containerStyle, secureTextEntry, style, ...props }: InputProps) {
  const { isDark } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = secureTextEntry !== undefined;

  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      {label && (
        <Text
          style={{
            fontSize: 14,
            fontWeight: '500',
            color: isDark ? COLORS.foregroundDark : COLORS.foreground,
          }}
        >
          {label}
        </Text>
      )}
      <View style={{ position: 'relative' }}>
        <TextInput
          placeholderTextColor={isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground}
          style={[
            {
              height: 44,
              borderWidth: 1,
              borderColor: error
                ? COLORS.destructive
                : isDark
                  ? COLORS.borderDark
                  : COLORS.border,
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingRight: isPassword ? 48 : 14,
              fontSize: 15,
              color: isDark ? COLORS.foregroundDark : COLORS.foreground,
              backgroundColor: isDark ? COLORS.cardDark : COLORS.card,
            },
            style,
          ]}
          secureTextEntry={isPassword && !showPassword}
          {...props}
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: 12,
              top: 0,
              bottom: 0,
              justifyContent: 'center',
            }}
          >
            {showPassword ? (
              <EyeOff size={20} color={COLORS.mutedForeground} />
            ) : (
              <Eye size={20} color={COLORS.mutedForeground} />
            )}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text style={{ fontSize: 12, color: COLORS.destructive }}>{error}</Text>
      )}
    </View>
  );
}
