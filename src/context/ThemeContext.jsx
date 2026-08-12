import { createContext, useContext, useState, useEffect } from 'react';
import { THEMES } from '../config/services';
import appConfig from '../config/appConfig.json';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(appConfig.theme || 'midnight');

  useEffect(() => {
    // Always set the data-theme attribute so CSS variables apply for every theme
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const currentTheme = THEMES.find(t => t.id === theme) || THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, setTheme, currentTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
