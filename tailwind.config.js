import { heroui } from "@heroui/react";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
        bebas: ['Poppins', 'sans-serif'], // Redirecting old font to Poppins
      },
      colors: {
        // Brand colors
        accent: {
          orange: '#F56200',
          blue: '#0069CC',
          'steel-blue': '#3A6EA5',
          gray: '#666666',
          'dark-gray': '#374151',
          'off-white': '#F5F5F5',
        }
      },
      backgroundImage: {
        'gradient-blue-orange': 'linear-gradient(to bottom, #0069CC, #F56200)',
        'gradient-orange-blue': 'linear-gradient(to right, #F56200, #0069CC)',
      }
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      layout: {
        dividerWeight: "2px",
        disabledOpacity: 0.5,
        fontSize: {
          tiny: "0.75rem",
          small: "0.875rem",
          medium: "1rem",
          large: "1.25rem",
        },
        lineHeight: {
          tiny: "1rem",
          small: "1.25rem",
          medium: "1.5rem",
          large: "1.75rem",
        },
        radius: {
          small: "2px",
          medium: "4px",
          large: "8px",
        },
        borderWidth: {
          small: "2px",
          medium: "4px",
          large: "8px",
        },
      },
      themes: {
        light: {
          colors: {
            background: "#f8fafc", // Very light blue-grey instead of pure white
            foreground: "#1e293b", // Darker grey for better contrast
            focus: "#F56200", // Orange focus to match theme
            divider: "#e2e8f0", // Subtle divider
            content1: {
              DEFAULT: "#f1f5f9", // Light blue-grey
              foreground: "#1e293b"
            },
            content2: {
              DEFAULT: "#e2e8f0", // Slightly darker blue-grey
              foreground: "#1e293b"
            },
            content3: {
              DEFAULT: "#cbd5e1", // Medium blue-grey
              foreground: "#1e293b"
            },
            content4: {
              DEFAULT: "#94a3b8", // Darker blue-grey
              foreground: "#ffffff"
            },
            default: {
              50: "#f8fafc",
              100: "#f1f5f9",
              200: "#e2e8f0",
              300: "#cbd5e1",
              400: "#94a3b8",
              500: "#64748b",
              600: "#475569",
              700: "#334155",
              800: "#1e293b",
              900: "#0f172a",
              DEFAULT: "#64748b",
              foreground: "#ffffff"
            },
            primary: {
              50: "#eff6ff",
              100: "#dbeafe",
              200: "#bfdbfe",
              300: "#93c5fd",
              400: "#60a5fa",
              500: "#0069CC", // A good shade of blue
              600: "#2563eb",
              700: "#1d4ed8",
              800: "#1e40af",
              900: "#1e3a8a",
              DEFAULT: "#3b82f6",
              foreground: "#ffffff"
            },
            secondary: {
              50: "#fff7ed",
              100: "#ffedd5",
              200: "#fed7aa",
              300: "#fdba74",
              400: "#fb923c",
              500: "#F56200", // A vibrant orange
              600: "#ea580c",
              700: "#c2410c",
              800: "#9a3412",
              900: "#7c2d12",
              DEFAULT: "#f97316",
              foreground: "#ffffff"
            },
            warning: {
              DEFAULT: "#facc15", // Tailwind yellow-400
              foreground: "#1f2937"
            },
            danger: {
              DEFAULT: "#ef4444", // Tailwind red-500
              foreground: "#ffffff"
            },
            success: {
              DEFAULT: "#22c55e", // Tailwind green-500
              foreground: "#ffffff"
            }
          },
          boxShadow: {
            DEFAULT: "inset 0 1px 0 0 rgba(255, 255, 255, 0.05), 0 1px 3px 0 rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.24)",
            neumorphic: "8px 8px 16px rgba(163, 177, 198, 0.6), -8px -8px 16px rgba(255, 255, 255, 0.5)",
            neumorphicInset: "inset 8px 8px 16px rgba(163, 177, 198, 0.6), inset -8px -8px 16px rgba(255, 255, 255, 0.5)",
            clay: "0 8px 32px rgba(31, 38, 135, 0.37)",
            orange: "0 4px 15px 0 rgba(234, 88, 12, 0.4), 0 2px 4px 0 rgba(194, 65, 12, 0.2)" // Enhanced orange shadow
          }
        },
        dark: {
          colors: {
            background: "#0f172a", // Deep blue-dark background
            foreground: "#e2e8f0", // Light blue-grey for text
            focus: "#f97316", // Orange for focus
            divider: "#1e293b", // Dark blue-grey for dividers
            content1: {
              DEFAULT: "#1e293b", // Dark blue-grey
              foreground: "#e2e8f0"
            },
            content2: {
              DEFAULT: "#334155", // Medium dark blue-grey
              foreground: "#e2e8f0"
            },
            content3: {
              DEFAULT: "#475569", // Lighter dark blue-grey
              foreground: "#e2e8f0"
            },
            content4: {
              DEFAULT: "#64748b", // Light blue-grey
              foreground: "#f8fafc"
            },
            default: {
              50: "#e2e8f0",
              100: "#cbd5e1",
              200: "#94a3b8",
              300: "#64748b",
              400: "#475569",
              500: "#334155",
              600: "#1e293b",
              700: "#0f172a",
              800: "#030712",
              900: "#000000",
              DEFAULT: "#94a3b8",
              foreground: "#1a202c"
            },
            primary: {
              50: "#fff7ed",
              100: "#ffedd5",
              200: "#fed7aa",
              300: "#fdba74",
              400: "#fb923c",
              500: "#f97316", // A good shade of orange
              600: "#ea580c",
              700: "#c2410c",
              800: "#9a3412",
              900: "#7c2d12",
              DEFAULT: "#f97316",
              foreground: "#1a202c" // Darker shade of blue for foreground in dark theme
            },
            secondary: {
              50: "#e2e8f0",
              100: "#cbd5e1",
              200: "#94a3b8",
              300: "#64748b",
              400: "#475569",
              500: "#334155", // A good shade of grey
              600: "#1e293b",
              700: "#0f172a",
              800: "#030712",
              900: "#000000",
              DEFAULT: "#94a3b8",
              foreground: "#1a202c"
            },
            warning: {
              DEFAULT: "#fbbf24", // Tailwind yellow-400
              foreground: "#1a202c"
            },
            danger: {
              DEFAULT: "#ef4444", // Tailwind red-500
              foreground: "#1a202c"
            },
            success: {
              DEFAULT: "#22c55e", // Tailwind green-500
              foreground: "#1a202c"
            }
          },
          boxShadow: {
            DEFAULT: "inset 0 1px 0 0 rgba(255, 255, 255, 0.05), 0 4px 15px 0 rgba(0, 0, 0, 0.25), 0 2px 4px 0 rgba(0, 0, 0, 0.22)",
            neumorphic: "8px 8px 16px rgba(15, 23, 42, 0.8), -8px -8px 16px rgba(51, 65, 85, 0.3)",
            neumorphicInset: "inset 8px 8px 16px rgba(15, 23, 42, 0.8), inset -8px -8px 16px rgba(51, 65, 85, 0.3)",
            clay: "0 8px 32px rgba(15, 23, 42, 0.6)",
            orange: "0 4px 15px 0 rgba(249, 115, 22, 0.4), 0 2px 4px 0 rgba(234, 88, 12, 0.3)" // Enhanced orange shadow for dark
          }
        }
      }
    })
  ]
}
