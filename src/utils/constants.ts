export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const COLORS = {
  primary: '#3B82F6',
  primaryDark: '#60A5FA',
  indigo: '#6366F1',
  cyan: '#06B6D4',
  success: '#22C55E',
  destructive: '#EF4444',
  warning: '#F59E0B',
  background: '#F8FAFC',
  backgroundDark: '#030712',
  card: '#FFFFFF',
  cardDark: '#0A0F1E',
  foreground: '#030712',
  foregroundDark: '#F8FAFC',
  muted: '#F1F5F9',
  mutedDark: '#1E293B',
  mutedForeground: '#64748B',
  mutedForegroundDark: '#94A3B8',
  border: '#E2E8F0',
  borderDark: '#1E293B',
} as const;
