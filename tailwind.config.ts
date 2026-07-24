import type { Config } from "tailwindcss";

/**
 * Waypoint — Tailwind CSS Configuration
 *
 * IMPORTANT: Every color class used in the app must be declared here as a
 * semantic token resolving to a CSS variable. Never use raw Tailwind color
 * classes (e.g. bg-blue-500) or hex literals anywhere in the codebase.
 *
 * Color tokens resolve via CSS variables set in globals.css for both
 * light (:root) and dark (.dark) themes.
 */
const config: Config = {
  // Use the 'class' strategy so next-themes can toggle dark mode
  darkMode: "class",

  // Scan all component/page files for class names
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      // =====================================================
      // § 5.1 Semantic Color Tokens
      // All values resolve to CSS variables set in globals.css.
      // This ensures both light and dark themes stay correct
      // as the app grows — never use colors not listed here.
      // =====================================================
      colors: {
        // Page/layout backgrounds
        background: "hsl(var(--background))",
        surface: "hsl(var(--surface))",

        // Text
        foreground: "hsl(var(--foreground))",
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },

        // Borders and dividers
        border: "hsl(var(--border))",

        // Primary action color (ocean blue)
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },

        // Accent color (waypoint amber — sparingly, for pins/markers)
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },

        // Semantic status colors
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        error: {
          DEFAULT: "hsl(var(--error))",
          foreground: "hsl(var(--error-foreground))",
        },

        // Input-specific (for form components)
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        // Card surface (slightly elevated above background)
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },

        // Popover/dropdown surface
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },

        // Destructive action (delete, danger)
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },

        // Secondary / ghost actions
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
      },

      // =====================================================
      // § 5.2 Typography
      // Fonts are loaded via next/font in layout.tsx
      // =====================================================
      fontFamily: {
        sans: ["var(--font-google-sans)", "system-ui", "sans-serif"],
        heading: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
      },

      // Type scale per §5.2: 14/16/18/20/24/32/40/56
      fontSize: {
        xs: ["0.875rem", { lineHeight: "1.25rem" }],
        sm: ["1rem", { lineHeight: "1.6" }],
        base: ["1.125rem", { lineHeight: "1.6" }],
        lg: ["1.25rem", { lineHeight: "1.5" }],
        xl: ["1.5rem", { lineHeight: "1.4" }],
        "2xl": ["2rem", { lineHeight: "1.3" }],
        "3xl": ["2.5rem", { lineHeight: "1.2" }],
        "4xl": ["3.5rem", { lineHeight: "1.1" }],
      },

      // =====================================================
      // § 5.4 Motion tokens
      // =====================================================
      transitionDuration: {
        micro: "150ms",
        standard: "250ms",
        complex: "400ms",
      },

      transitionTimingFunction: {
        entrance: "cubic-bezier(0, 0, 0.2, 1)", // ease-out
        exit: "cubic-bezier(0.4, 0, 1, 1)", // ease-in
      },

      // Border radius
      borderRadius: {
        sm: "0.375rem",
        DEFAULT: "0.5rem",
        md: "0.625rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        full: "9999px",
      },

      // Box shadow — elevation-based, tinted by --shadow-tint for depth
      boxShadow: {
        sm: "0 1px 2px 0 hsl(var(--shadow-tint) / 0.06)",
        DEFAULT:
          "0 1px 2px 0 hsl(var(--shadow-tint) / 0.06), 0 2px 6px -1px hsl(var(--shadow-tint) / 0.08)",
        md: "0 2px 4px -1px hsl(var(--shadow-tint) / 0.08), 0 6px 16px -4px hsl(var(--shadow-tint) / 0.10)",
        lg: "0 4px 8px -2px hsl(var(--shadow-tint) / 0.10), 0 14px 32px -8px hsl(var(--shadow-tint) / 0.14)",
        xl: "0 8px 16px -4px hsl(var(--shadow-tint) / 0.12), 0 24px 48px -12px hsl(var(--shadow-tint) / 0.18)",
        glow: "0 0 0 1px hsl(var(--primary) / 0.15), 0 8px 24px -8px hsl(var(--primary) / 0.35)",
      },

      // Keyframes for micro-animations
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(8px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        spin: {
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-in": "fadeIn 250ms ease-out",
        "fade-in-up": "fadeInUp 250ms ease-out",
        "scale-in": "scaleIn 150ms ease-out",
        "slide-in-right": "slideInRight 250ms ease-out",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        spin: "spin 1s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
