import { useState, useEffect } from 'react';
import { getTheme } from '../config/caseThemes';

/**
 * Custom hook for applying case-specific themes
 * @param {string} caseId - The ID of the current case
 * @returns {object} Theme configuration and utilities
 */
export const useTheme = (caseId) => {
  const [theme, setTheme] = useState(getTheme(caseId));

  useEffect(() => {
    if (!caseId) return;
    
    const newTheme = getTheme(caseId);
    setTheme(newTheme);
    
    // Apply CSS custom properties to root
    const root = document.documentElement;
    
    // Set color variables
    root.style.setProperty('--color-primary', newTheme.colors.primary);
    root.style.setProperty('--color-accent', newTheme.colors.accent);
    root.style.setProperty('--color-success', newTheme.colors.success);
    root.style.setProperty('--color-warning', newTheme.colors.warning);
    root.style.setProperty('--color-error', newTheme.colors.error);
    root.style.setProperty('--color-muted', newTheme.colors.muted);
    
    // Set font variables
    root.style.setProperty('--font-heading', newTheme.fonts.heading);
    root.style.setProperty('--font-body', newTheme.fonts.body);
    root.style.setProperty('--font-mono', newTheme.fonts.mono);
    
    // Set style variables
    root.style.setProperty('--border-radius', newTheme.style.borderRadius);
    
  }, [caseId]);

  return {
    theme,
    colors: theme.colors,
    backgrounds: theme.backgrounds,
    fonts: theme.fonts,
    style: theme.style,
    assets: theme.assets,
    
    // Utility functions
    getColor: (colorName) => theme.colors[colorName] || theme.colors.primary,
    getBg: (bgName) => theme.backgrounds[bgName] || theme.backgrounds.main,
  };
};

export default useTheme;
