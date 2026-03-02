// Design token utilities for brutalist minimalist theme
export const brutalistTokens = {
  // Typography
  typography: {
    heroTitle: 'text-5xl md:text-7xl font-black uppercase tracking-tighter leading-tight',
    sectionTitle: 'text-4xl md:text-5xl font-bold uppercase tracking-tight',
    subtitle: 'text-lg md:text-xl font-light tracking-wide opacity-70',
    body: 'text-base md:text-lg leading-relaxed font-normal',
    small: 'text-sm md:text-base font-normal opacity-60'
  },

  // Layout
  layout: {
    container: 'max-w-7xl mx-auto px-4 md:px-6 lg:px-8',
    section: 'py-16 md:py-24 lg:py-32',
    sectionLarge: 'py-24 md:py-40 lg:py-56'
  },

  // Colors
  colors: {
    primary: '#000000',
    secondary: '#ffffff',
    accent: '#0f172a',
    border: '#e2e8f0',
    text: '#1e293b',
    muted: '#64748b',
    background: '#f8fafc'
  },

  // Spacing
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
    '4xl': '6rem'
  },

  // Animation
  animation: {
    smooth: 'transition-all duration-300 ease-out',
    easeInOutQuad: 'cubic-bezier(0.45, 0, 0.55, 1)',
    easeOutQuad: 'cubic-bezier(0, 0, 0.58, 1)',
    easeInQuad: 'cubic-bezier(0.42, 0, 1, 1)'
  }
};

// Brutalist border styles
export const brutalistBorders = {
  thin: 'border border-black dark:border-white',
  medium: 'border-2 border-black dark:border-white',
  thick: 'border-4 border-black dark:border-white',
  top: 'border-t-2 border-black dark:border-white',
  bottom: 'border-b-2 border-black dark:border-white'
};

// Brutalist button styles
export const brutalistButtons = {
  primary: 'px-6 md:px-8 py-3 md:py-4 bg-black dark:bg-white text-white dark:text-black font-bold uppercase text-sm tracking-widest hover:bg-black/80 dark:hover:bg-white/80 transition-colors duration-200',
  secondary: 'px-6 md:px-8 py-3 md:py-4 border-2 border-black dark:border-white text-black dark:text-white font-bold uppercase text-sm tracking-widest hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-colors duration-200',
  outline: 'px-6 py-3 border border-black dark:border-white text-black dark:text-white font-semibold uppercase text-xs tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200'
};

export default brutalistTokens;
