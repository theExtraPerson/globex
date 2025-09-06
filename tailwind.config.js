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
        sans: ['Space Grotesk', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-blue-orange': 'linear-gradient(to bottom, #ADD8E6, #FFA500)',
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
            background: "#ffffff",
            foreground: "#1f2937", // Dark grey for text
            focus: "#2563eb", // A darker blue for focus
            divider: "#e5e7eb", // Light grey for dividers
            content1: {
              DEFAULT: "#ffffff",
              foreground: "#1f2937"
            },
            content2: {
              DEFAULT: "#f9fafb", // Off-white
              foreground: "#1f2937"
            },
            content3: {
              DEFAULT: "#f3f4f6", // Light grey
              foreground: "#1f2937"
            },
            content4: {
              DEFAULT: "#e5e7eb", // Slightly darker grey
              foreground: "#1f2937"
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
              500: "#3b82f6", // A good shade of blue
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
              500: "#f97316", // A vibrant orange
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
            },
            boxShadow: {
              DEFAULT: "0 1px 3px 0 rgba(224, 97, 6, 0.5), 0 1px 2px 0 rgba(206, 93, 12, 0.3)" // Orange box-shadow
            }
          }
        },
        dark: {
          colors: {
            background: "#202c3c", // Light shade of blue for dark theme background
            foreground: "#e2e8f0", // Light grey for general text in dark mode
            focus: "#f97316", // Orange for focus
            divider: "#374151", // Dark grey for dividers
            content1: {
              DEFAULT: "#1f2937", // Dark grey
              foreground: "#1a202c"
            },
            content2: {
              DEFAULT: "#374151", // Slightly lighter dark grey
              foreground: "#1a202c"
            },
            content3: {
              DEFAULT: "#4b5563", // Medium dark grey
              foreground: "#1a202c"
            },
            content4: {
              DEFAULT: "#6b7280", // Lighter dark grey
              foreground: "#1a202c"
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
            DEFAULT: "0 1px 3px 0 rgba(107, 114, 128, 0.5), 0 1px 2px 0 rgba(249, 115, 22, 0.3)" // Grey and orange box-shadow
          }
        }
      }
    })
  ]
}
