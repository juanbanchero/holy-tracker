/**
 * Holy Tracker V2 - Minimalist Design System
 * Inspired by Vercel, Raycast, and Linear
 * 
 * Core Principles:
 * - Monochrome palette with subtle accents
 * - No gradients or complex effects
 * - Minimal animations (only essential feedback)
 * - Clean 1px borders
 * - Professional typography
 * - Generous white space
 */

// Color Palette - Monochrome with subtle accents
export const colors = {
  // Base colors
  background: {
    light: '#ffffff',
    dark: '#000000',
  },
  foreground: {
    light: '#000000',
    dark: '#ffffff',
  },
  
  // Gray scale - 11 steps for granular control
  gray: {
    50: '#fafafa',
    100: '#f4f4f5',
    200: '#e4e4e7',
    300: '#d4d4d8',
    400: '#a1a1aa',
    500: '#71717a',
    600: '#52525b',
    700: '#3f3f46',
    800: '#27272a',
    900: '#18181b',
    950: '#09090b',
  },
  
  // Accent colors - use sparingly
  accent: {
    blue: '#0070f3',    // Primary actions, links
    green: '#00a76f',   // Success states
    red: '#e00',        // Error states, destructive actions
    amber: '#f5a623',   // Warning states
  },
  
  // Semantic colors
  semantic: {
    border: {
      light: '#e4e4e7',
      dark: '#27272a',
    },
    borderHover: {
      light: '#d4d4d8',
      dark: '#3f3f46',
    },
    surface: {
      light: '#ffffff',
      dark: '#09090b',
    },
    surfaceHover: {
      light: '#fafafa',
      dark: '#18181b',
    },
    muted: {
      light: '#a1a1aa',
      dark: '#52525b',
    },
    subtle: {
      light: '#d4d4d8',
      dark: '#3f3f46',
    },
  },
}

// Typography Scale - Constrained system (11px to 20px)
export const typography = {
  fontSize: {
    '2xs': '11px',  // Smallest text, metadata
    'xs': '12px',   // Small labels, helper text
    'sm': '13px',   // Secondary text, descriptions
    'base': '14px', // Body text, default size
    'md': '15px',   // Emphasized body text
    'lg': '16px',   // Small headings
    'xl': '18px',   // Medium headings
    '2xl': '20px',  // Large headings
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.2,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
  },
  letterSpacing: {
    tighter: '-0.02em',
    tight: '-0.011em',
    normal: '0',
    wide: '0.025em',
  },
}

// Spacing System - 4px base unit
export const spacing = {
  0: '0px',
  1: '4px',    // Minimum spacing
  2: '8px',    // Tight spacing
  3: '12px',   // Compact spacing
  4: '16px',   // Default spacing
  5: '20px',   // Medium spacing
  6: '24px',   // Large spacing
  8: '32px',   // Extra large spacing
  10: '40px',  // Huge spacing
  12: '48px',  // Massive spacing
  16: '64px',  // Section spacing
  20: '80px',  // Page spacing
  24: '96px',  // Layout spacing
}

// Border Radius
export const borderRadius = {
  none: '0px',
  sm: '4px',      // Small elements
  base: '6px',    // Default radius
  md: '8px',      // Medium elements
  lg: '12px',     // Large elements
  xl: '16px',     // Extra large elements
  full: '9999px', // Pills, circles
}

// Shadows - Minimal, subtle
export const shadows = {
  none: 'none',
  xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  base: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  md: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  lg: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  xl: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
}

// Animation - Fast and snappy
export const animation = {
  duration: {
    instant: '0ms',
    fast: '100ms',
    base: '150ms',
    moderate: '200ms',
    slow: '300ms',
  },
  easing: {
    linear: 'linear',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
}

// Z-Index scale
export const zIndex = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  overlay: 30,
  modal: 40,
  popover: 50,
  tooltip: 60,
  toast: 70,
  commandPalette: 100,
}

// Breakpoints
export const breakpoints = {
  xs: '475px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
}

// Export CSS variables for runtime use
export const getCSSVariables = (theme: 'light' | 'dark' = 'dark') => {
  const isDark = theme === 'dark'
  
  return {
    // Colors
    '--color-background': isDark ? colors.background.dark : colors.background.light,
    '--color-foreground': isDark ? colors.foreground.dark : colors.foreground.light,
    
    // Gray scale
    '--gray-50': colors.gray[50],
    '--gray-100': colors.gray[100],
    '--gray-200': colors.gray[200],
    '--gray-300': colors.gray[300],
    '--gray-400': colors.gray[400],
    '--gray-500': colors.gray[500],
    '--gray-600': colors.gray[600],
    '--gray-700': colors.gray[700],
    '--gray-800': colors.gray[800],
    '--gray-900': colors.gray[900],
    '--gray-950': colors.gray[950],
    
    // Semantic colors
    '--color-border': isDark ? colors.semantic.border.dark : colors.semantic.border.light,
    '--color-border-hover': isDark ? colors.semantic.borderHover.dark : colors.semantic.borderHover.light,
    '--color-surface': isDark ? colors.semantic.surface.dark : colors.semantic.surface.light,
    '--color-surface-hover': isDark ? colors.semantic.surfaceHover.dark : colors.semantic.surfaceHover.light,
    '--color-muted': isDark ? colors.semantic.muted.dark : colors.semantic.muted.light,
    '--color-subtle': isDark ? colors.semantic.subtle.dark : colors.semantic.subtle.light,
    
    // Accent colors
    '--accent-blue': colors.accent.blue,
    '--accent-green': colors.accent.green,
    '--accent-red': colors.accent.red,
    '--accent-amber': colors.accent.amber,
    
    // Typography
    '--font-size-2xs': typography.fontSize['2xs'],
    '--font-size-xs': typography.fontSize.xs,
    '--font-size-sm': typography.fontSize.sm,
    '--font-size-base': typography.fontSize.base,
    '--font-size-md': typography.fontSize.md,
    '--font-size-lg': typography.fontSize.lg,
    '--font-size-xl': typography.fontSize.xl,
    '--font-size-2xl': typography.fontSize['2xl'],
    
    // Spacing
    '--space-1': spacing[1],
    '--space-2': spacing[2],
    '--space-3': spacing[3],
    '--space-4': spacing[4],
    '--space-5': spacing[5],
    '--space-6': spacing[6],
    '--space-8': spacing[8],
    '--space-10': spacing[10],
    '--space-12': spacing[12],
    '--space-16': spacing[16],
    
    // Border radius
    '--radius-sm': borderRadius.sm,
    '--radius': borderRadius.base,
    '--radius-md': borderRadius.md,
    '--radius-lg': borderRadius.lg,
    '--radius-xl': borderRadius.xl,
    '--radius-full': borderRadius.full,
    
    // Shadows
    '--shadow-xs': shadows.xs,
    '--shadow-sm': shadows.sm,
    '--shadow': shadows.base,
    '--shadow-md': shadows.md,
    '--shadow-lg': shadows.lg,
    
    // Animation
    '--duration-instant': animation.duration.instant,
    '--duration-fast': animation.duration.fast,
    '--duration-base': animation.duration.base,
    '--duration-moderate': animation.duration.moderate,
    '--duration-slow': animation.duration.slow,
    
    '--easing-linear': animation.easing.linear,
    '--easing-in': animation.easing.in,
    '--easing-out': animation.easing.out,
    '--easing-in-out': animation.easing.inOut,
  }
}

// Tailwind config extension
export const tailwindConfig = {
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
        border: 'var(--color-border)',
        'border-hover': 'var(--color-border-hover)',
        surface: 'var(--color-surface)',
        'surface-hover': 'var(--color-surface-hover)',
        muted: 'var(--color-muted)',
        subtle: 'var(--color-subtle)',
        accent: {
          blue: 'var(--accent-blue)',
          green: 'var(--accent-green)',
          red: 'var(--accent-red)',
          amber: 'var(--accent-amber)',
        },
        gray: colors.gray,
      },
      fontSize: typography.fontSize,
      spacing: spacing,
      borderRadius: borderRadius,
      boxShadow: shadows,
      transitionDuration: animation.duration,
      transitionTimingFunction: animation.easing,
      zIndex: zIndex,
      screens: breakpoints,
    },
  },
}