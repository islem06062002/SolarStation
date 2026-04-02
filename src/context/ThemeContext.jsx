// src/context/ThemeContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { createTheme } from '../config/theme';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('themeMode');
    return saved || 'dark';
  });

  const [theme, setTheme] = useState(() => createTheme(mode));

  useEffect(() => {
    const newTheme = createTheme(mode);
    setTheme(newTheme);
    localStorage.setItem('themeMode', mode);
    document.body.className = mode === 'dark' ? 'dark-mode' : 'light-mode';
    document.body.style.background = newTheme.colors.bg[0];
    document.body.style.color = newTheme.colors.text.primary;
  }, [mode]);

  const toggleTheme = () => {
    setMode(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, mode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};