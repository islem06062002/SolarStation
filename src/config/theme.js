// src/config/theme.js

export const darkTheme = {
  colors: {
    bg: {
      0: '#03050b',
      1: '#0f172a',
      2: '#1e293b',
      3: '#232b42',
      4: '#334155',
    },
    accent: {
      primary: '#00f0b5',
      secondary: '#f59e0b',
      tertiary: '#3b82f6',
      warning: '#ffd966',
      danger: '#ff6b6b',
      info: '#6bcbff',
      purple: '#a855f7',
    },
    text: {
      primary: '#e2e8f0',
      secondary: '#94a3b8',
      tertiary: '#64748b',
      muted: '#475569',
      dark: '#1e293b',
    },
    chart: {
      temp_air: '#ef4444',
      temp_panel: '#f97316',
      courant: '#f59e0b',
      tension: '#22c55e',
      humidite: '#3b82f6',
      ldr1: '#f59e0b',
      ldr2: '#eab308',
      pluie: '#3b82f6',
    },
  },
  gradients: {
    card: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
    cardHover: 'linear-gradient(145deg, #232b42 0%, #1e293b 100%)',
    glow: 'radial-gradient(circle at 50% 0%, rgba(0,240,181,0.1) 0%, transparent 70%)',
    button: 'linear-gradient(135deg, #00f0b5 0%, #00c48c 100%)',
    buttonHover: 'linear-gradient(135deg, #00ffc2 0%, #00f0b5 100%)',
  },
  shadows: {
    sm: '0 4px 12px rgba(0, 0, 0, 0.3)',
    md: '0 8px 24px rgba(0, 0, 0, 0.4)',
    lg: '0 16px 48px rgba(0, 0, 0, 0.5)',
    glow: '0 0 20px rgba(0,240,181,0.3)',
    inner: 'inset 0 2px 4px rgba(0,0,0,0.3)',
  },
  typography: {
    fontFamily: {
      primary: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', 'DM Mono', monospace",
      display: "'Clash Display', 'Inter', sans-serif",
    },
    sizes: {
      xs: '0.65rem',
      sm: '0.75rem',
      base: '0.875rem',
      lg: '1rem',
      xl: '1.125rem',
      '2xl': '1.25rem',
      '3xl': '1.5rem',
      '4xl': '2rem',
    },
    weights: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  animations: {
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    pulse: 'pulse 2s infinite',
    float: 'float 6s ease-in-out infinite',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
    full: '9999px',
  },
};

export const lightTheme = {
  colors: {
    bg: {
      0: '#f0f4f8',
      1: '#e2e8f2',
      2: '#ffffff',
      3: '#dce4f0',
      4: '#c8d4e8',
    },
    accent: {
      primary: '#00b389',
      secondary: '#e8932a',
      tertiary: '#3b5ce6',
      warning: '#d4a017',
      danger: '#e04545',
      info: '#2a9fd6',
      purple: '#7c3aed',
    },
    text: {
      primary: '#0f172a',
      secondary: '#334155',
      tertiary: '#64748b',
      muted: '#94a3b8',
      dark: '#1e293b',
    },
    chart: {
      temp_air: '#e04545',
      temp_panel: '#f97316',
      courant: '#e8932a',
      tension: '#00b389',
      humidite: '#2a9fd6',
      ldr1: '#e8932a',
      ldr2: '#d4a017',
      pluie: '#3b82f6',
    },
  },
  gradients: {
    card: 'linear-gradient(145deg, #ffffff 0%, #f0f4f8 100%)',
    cardHover: 'linear-gradient(145deg, #dce4f0 0%, #ffffff 100%)',
    glow: 'radial-gradient(circle at 50% 0%, rgba(0,179,137,0.1) 0%, transparent 70%)',
    button: 'linear-gradient(135deg, #00b389 0%, #009970 100%)',
    buttonHover: 'linear-gradient(135deg, #00c99a 0%, #00b389 100%)',
  },
  shadows: {
    sm: '0 4px 12px rgba(0, 0, 0, 0.08)',
    md: '0 8px 24px rgba(0, 0, 0, 0.12)',
    lg: '0 16px 48px rgba(0, 0, 0, 0.16)',
    glow: '0 0 20px rgba(0,179,137,0.2)',
    inner: 'inset 0 2px 4px rgba(0,0,0,0.06)',
  },
  typography: darkTheme.typography,
  animations: darkTheme.animations,
  breakpoints: darkTheme.breakpoints,
  borderRadius: darkTheme.borderRadius,
};

export function createTheme(mode) {
  return mode === 'dark' ? darkTheme : lightTheme;
}

export const theme = darkTheme;
export default darkTheme;