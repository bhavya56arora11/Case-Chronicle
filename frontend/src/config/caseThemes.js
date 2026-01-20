export const caseThemes = {
  martha_thomas_1879: {
    id: "martha_thomas_1879",
    name: "The Thames Horror",
    era: "Victorian (1879)",
    location: "Richmond-upon-Thames",
    
    colors: {
      primary: "#f59e0b",      // Amber
      accent: "#ea580c",       // Orange
      success: "#10b981",      // Green
      warning: "#f59e0b",      // Amber
      error: "#ef4444",        // Red
      muted: "#64748b",        // Slate gray
    },
    
    // Background gradients
    backgrounds: {
      main: "from-slate-950 via-slate-900 to-slate-950",
      card: "from-slate-900/80 to-slate-950/80",
      accent: "from-amber-500/20 to-orange-500/5",
    },
    
    // Typography
    fonts: {
      heading: "serif",
      body: "sans-serif",
      mono: "monospace",
    },
    
    // UI Style
    style: {
      borderRadius: "0.5rem",
      glassmorphism: true,
      animations: "smooth",
    },
    
    // Case-specific assets
    assets: {
      thumbnail: "/assets/cases/thames-horror-thumb.jpg",
      hero: "/assets/cases/thames-horror-hero.jpg",
    }
  },
  
  // Future cases can be added here
  // modern_murder_2024: { ... },
  // cold_case_1995: { ... },
};

// Default theme for cases without specific theme
export const defaultTheme = {
  id: "default",
  name: "Default Investigation",
  era: "Modern",
  location: "Unknown",
  
  colors: {
    primary: "#3b82f6",      // Blue
    accent: "#8b5cf6",       // Purple
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
    muted: "#64748b",
  },
  
  backgrounds: {
    main: "from-slate-950 via-slate-900 to-slate-950",
    card: "from-slate-900/80 to-slate-950/80",
    accent: "from-blue-500/20 to-purple-500/5",
  },
  
  fonts: {
    heading: "sans-serif",
    body: "sans-serif",
    mono: "monospace",
  },
  
  style: {
    borderRadius: "0.5rem",
    glassmorphism: true,
    animations: "smooth",
  },
  
  assets: {
    thumbnail: "/assets/cases/default-thumb.jpg",
    hero: "/assets/cases/default-hero.jpg",
  }
};

/**
 * Get theme for a specific case
 * @param {string} caseId - The case ID
 * @returns {object} Theme configuration
 */
export const getTheme = (caseId) => {
  return caseThemes[caseId] || defaultTheme;
};

/**
 * Get all available case themes
 * @returns {object} All case themes
 */
export const getAllThemes = () => {
  return caseThemes;
};
