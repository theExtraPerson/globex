/**
 * Globex Shipping Theme Colors
 * Blue (#3b82f6), Orange (#f97316), Gray color scheme
 */

export const themeColors = {
  // Primary: Blue
  primary: {
    light: '#3b82f6',
    dark: '#2563eb',
    darker: '#1d4ed8',
    lightest: '#dbeafe',
    pale: '#eff6ff',
  },
  
  // Secondary: Orange
  secondary: {
    light: '#f97316',
    dark: '#ea580c',
    darker: '#c2410c',
    lightest: '#ffedd5',
    pale: '#fff7ed',
  },
  
  // Neutral: Gray
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  
  // Status Colors
  status: {
    delivered: '#22c55e', // Green
    inTransit: '#3b82f6', // Blue
    pending: '#f59e0b', // Amber
    customs: '#8b5cf6', // Purple
    cancelled: '#ef4444', // Red
    warning: '#facc15', // Yellow
  },
  
  // Semantic Colors
  semantic: {
    success: '#22c55e',
    warning: '#facc15',
    danger: '#ef4444',
    info: '#3b82f6',
  },
};

/**
 * TailwindCSS Color Classes Generator
 */
export const getStatusBadgeClass = (status: string): string => {
  const uppercased = status?.toUpperCase() || '';
  
  if (uppercased.includes('DELIVERED')) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
  } else if (uppercased.includes('IN_TRANSIT') || uppercased.includes('OUT_FOR_DELIVERY')) {
    return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
  } else if (uppercased.includes('PENDING') || uppercased.includes('CONFIRMED') || uppercased.includes('PACKED')) {
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
  } else if (uppercased.includes('CUSTOMS')) {
    return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
  } else if (uppercased.includes('CANCELLED')) {
    return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
  }
  
  return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
};

/**
 * Framer Motion Variants
 */
export const animationVariants = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  },
  
  item: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  },
  
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3 },
  },
  
  slideInLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: 0.3 },
  },
  
  slideInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: 0.3 },
  },
  
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
    transition: { duration: 0.3 },
  },
};

/**
 * Card styling variants
 */
export const cardClasses = {
  elevated: 'bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 dark:border-slate-700',
  outlined: 'bg-transparent border-2 border-primary rounded-lg hover:border-secondary transition-colors',
  ghost: 'bg-transparent hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors',
};

/**
 * Button styling variants
 */
export const buttonClasses = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors',
  secondary: 'bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors',
  outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg font-medium transition-colors',
};

export default themeColors;
