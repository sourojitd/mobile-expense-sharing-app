import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { COLORS } from '../../utils/constants';
import { useTheme } from '../../contexts/ThemeContext';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message }: LoadingScreenProps) {
  const { isDark } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isDark ? COLORS.backgroundDark : COLORS.background,
      }}
    >
      <ActivityIndicator size="large" color={COLORS.indigo} />
      {message && (
        <Text
          style={{
            marginTop: 16,
            fontSize: 15,
            color: isDark ? COLORS.mutedForegroundDark : COLORS.mutedForeground,
          }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
