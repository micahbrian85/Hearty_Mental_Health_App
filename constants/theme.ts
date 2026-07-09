const moodColors = {
  1: '#D32F2F',
  2: '#FFA726',
  3: '#FFD54F',
  4: '#81C784',
  5: '#4CAF50',
} as const;

export const lightColors = {
  primary: '#00796B',
  primaryLight: '#48A999',
  primaryDark: '#004D40',
  secondary: '#00BCD4',
  secondaryLight: '#62EFFF',
  secondaryDark: '#008BA3',
  accent: '#4CAF50',
  accentLight: '#80E27E',
  accentDark: '#087F23',

  background: '#F5F5F5',
  backgroundLight: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceLight: '#F9F9F9',

  text: '#212121',
  textSecondary: '#757575',
  textDisabled: '#BDBDBD',

  error: '#D32F2F',
  success: '#4CAF50',
  warning: '#FFA726',
  info: '#29B6F6',

  border: '#E0E0E0',
  divider: '#EEEEEE',

  moodColors,
};

export const darkColors = {
  primary: '#4DB6AC',
  primaryLight: '#80CBC4',
  primaryDark: '#00796B',
  secondary: '#4DD0E1',
  secondaryLight: '#B2EBF2',
  secondaryDark: '#00ACC1',
  accent: '#81C784',
  accentLight: '#A5D6A7',
  accentDark: '#388E3C',

  background: '#121212',
  backgroundLight: '#1E1E1E',
  surface: '#1E1E1E',
  surfaceLight: '#2C2C2C',

  text: '#F5F5F5',
  textSecondary: '#AAAAAA',
  textDisabled: '#555555',

  error: '#EF5350',
  success: '#66BB6A',
  warning: '#FFA726',
  info: '#29B6F6',

  border: '#333333',
  divider: '#2A2A2A',

  moodColors,
};

// Static fallback used by files that haven't adopted useTheme yet
export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography = {
  fontFamily: {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  lineHeight: {
    body: 1.5,
    heading: 1.2,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};
