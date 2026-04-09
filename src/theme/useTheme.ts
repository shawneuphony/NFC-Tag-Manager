// src/theme/useTheme.ts
//
// Redesigned theme inspired by karata.tech:
//   - Background: warm off-white / cream  (#F5F4EF)
//   - Surface: pure white cards
//   - Primary text: deep navy (#0D0D1A)
//   - Accent: lime green (#B8FF57) — used for CTAs and active states
//   - Secondary accent: dark navy (#0D0D1A) — used for filled buttons
//   - Muted text: medium gray (#6B7280)

import { useColorScheme } from 'react-native';

export const lightTheme = {
  colors: {
    background: '#F5F4EF',       // warm cream page background
    surface: '#FFFFFF',           // card / sheet surfaces
    surfaceAlt: '#EDECE6',        // slightly darker surface for grouped rows
    textPrimary: '#0D0D1A',       // near-black navy
    textSecondary: '#6B7280',     // muted gray
    textTertiary: '#9CA3AF',      // hint / placeholder
    accent: '#B8FF57',            // lime green CTA
    accentText: '#0D0D1A',        // text ON accent background
    primary: '#0D0D1A',           // filled dark button bg
    primaryText: '#FFFFFF',       // text on dark button
    info: '#378ADD',
    infoBg: '#E8F1FD',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: '#E2E1D9',            // warm border
    borderStrong: '#C8C7BF',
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
    heading: { fontSize: 20, fontWeight: '600' as const },
    body: { fontSize: 14, fontWeight: '400' as const },
    caption: { fontSize: 12, fontWeight: '400' as const },
  },
};

export const darkTheme = {
  colors: {
    background: '#0D0D1A',
    surface: '#1A1A2E',
    surfaceAlt: '#22223A',
    textPrimary: '#F5F4EF',
    textSecondary: '#A0A0B0',
    textTertiary: '#6B6B80',
    accent: '#B8FF57',
    accentText: '#0D0D1A',
    primary: '#F5F4EF',
    primaryText: '#0D0D1A',
    info: '#378ADD',
    infoBg: '#1E3A5F',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: '#2A2A40',
    borderStrong: '#3A3A55',
  },
  spacing: lightTheme.spacing,
  typography: lightTheme.typography,
};

export type Theme = typeof lightTheme;

export const useTheme = (): Theme => {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? darkTheme : lightTheme;
};