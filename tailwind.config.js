/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        organic: {
          forest: {
            DEFAULT: '#1c3f24',
            light: '#2a5a35',
            dark: '#112816',
          },
          leaf: {
            DEFAULT: '#2e7d32',
            light: '#4caf50',
            dark: '#1b5e20',
          },
          sage: {
            DEFAULT: '#81c784',
            light: '#a5d6a7',
            dark: '#66bb6a',
          },
          olive: {
            DEFAULT: '#556b2f',
            light: '#6b8e23',
            dark: '#3e4f22',
          },
          beige: {
            DEFAULT: '#f7f5f0',
            light: '#faf9f6',
            dark: '#ebe7dd',
          },
          cream: {
            DEFAULT: '#faf9f6',
            light: '#ffffff',
            dark: '#f3f1eb',
          },
          earth: {
            DEFAULT: '#d2b48c',
            light: '#e6d4c1',
            dark: '#b3956f',
            wood: '#8b5a2b',
          }
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Outfit", "sans-serif"],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(28, 63, 36, 0.08), 0 2px 8px -1px rgba(28, 63, 36, 0.04)',
        'premium-hover': '0 12px 30px -4px rgba(28, 63, 36, 0.12), 0 4px 12px -2px rgba(28, 63, 36, 0.06)',
        'soft': '0 2px 12px rgba(0, 0, 0, 0.03)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [],
}
