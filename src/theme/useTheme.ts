// src/theme/useTheme.ts
import { useColorScheme } from 'react-native';

export const lightTheme = {
  colors: {
    background: '#FFFFFF',
    surface: '#F8F9FA',
    textPrimary: '#1A1A1A',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    info: '#378ADD',
    infoBg: '#E8F1FD',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: '#E5E5E5',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  typography: {
    heading: {
      fontSize: 20,
      fontWeight: '600',
    },
    body: {
      fontSize: 14,
      fontWeight: '400',
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
    },
  },
};

export const darkTheme = {
  colors: {
    background: '#1A1A1A',
    surface: '#2D2D2D',
    textPrimary: '#FFFFFF',
    textSecondary: '#A0A0A0',
    textTertiary: '#6B7280',
    info: '#378ADD',
    infoBg: '#1E3A5F',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: '#404040',
  },
  spacing: lightTheme.spacing,
  typography: lightTheme.typography,
};

export const useTheme = () => {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? darkTheme : lightTheme;
};