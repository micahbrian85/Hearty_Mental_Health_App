import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { lightColors, darkColors } from '@/constants/theme';

type Colors = typeof lightColors;

interface ThemeContextType {
  isDark: boolean;
  colors: Colors;
  toggleDark: (value: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  colors: lightColors,
  toggleDark: () => {},
});

const STORAGE_KEY = 'hearty_dark_mode';

export function ThemeProvider({ children, userId }: { children: React.ReactNode; userId?: string }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val !== null) setIsDark(val === 'true');
    });
  }, []);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('profiles')
      .select('preferences')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.preferences?.dark_mode !== undefined) {
          const val = Boolean(data.preferences.dark_mode);
          setIsDark(val);
          AsyncStorage.setItem(STORAGE_KEY, String(val));
        }
      });
  }, [userId]);

  const toggleDark = (value: boolean) => {
    setIsDark(value);
    AsyncStorage.setItem(STORAGE_KEY, String(value));
  };

  return (
    <ThemeContext.Provider value={{ isDark, colors: isDark ? darkColors : lightColors, toggleDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
