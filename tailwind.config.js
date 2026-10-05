/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    {
      pattern: /(bg|text|border|ring)-(orange|purple|blue|green|red|yellow|gray|zinc|emerald)-(50|100|200|300|400|500|600|700|800|900|950)/,
    },
    'border-primary',
    'bg-primary',
    'bg-success',
    'bg-warning',
    'bg-error',
    'text-primary',
    'text-success',
    'text-warning',
    'text-error',
  ],
  theme: {
    extend: {
      colors: {
        page: "var(--color-bg-page)",
        surface: "var(--color-surface)",
        "surface-dim": "var(--color-surface-dim)",
        "surface-container-lowest": "var(--color-surface-container-lowest)",
        "surface-container-low": "var(--color-surface-container-low)",
        "surface-container": "var(--color-surface-container)",
        "surface-container-high": "var(--color-surface-container-high)",
        "surface-container-highest": "var(--color-surface-container-highest)",
        
        "on-surface": "var(--color-on-surface)",
        "on-surface-variant": "var(--color-on-surface-variant)",
        "text-muted": "var(--color-on-surface-variant)",
        
        primary: {
          DEFAULT: "var(--color-primary)",
          hover: "var(--color-primary-hover)",
          container: "var(--color-primary-container)",
        },
        "on-primary": "var(--color-on-primary)",
        "on-primary-container": "var(--color-on-primary-container)",
        
        secondary: {
          DEFAULT: "var(--color-secondary)",
          hover: "var(--color-secondary-hover)",
          container: "var(--color-secondary-container)",
        },
        "on-secondary": "var(--color-on-secondary)",
        "on-secondary-container": "var(--color-on-secondary-container)",
        
        accent: {
          DEFAULT: "var(--color-accent)",
          container: "var(--color-accent-container)",
        },

        outline: {
          DEFAULT: "var(--color-outline)",
          strong: "var(--color-outline-strong)",
        },
        
        success: {
          DEFAULT: "var(--color-success)",
          container: "var(--color-success-container)",
        },
        warning: {
          DEFAULT: "var(--color-warning)",
          container: "var(--color-warning-container)",
        },
        error: {
          DEFAULT: "var(--color-error)",
          container: "var(--color-error-container)",
        },

        // Backward compatibility mappings
        card: "var(--color-surface-container)",
        dark: "var(--color-on-surface)",
        mid: "var(--color-on-surface-variant)",
        light: "var(--color-on-surface-variant)",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        label: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        'card': '16px',
        'card-xl': '20px',
        'pill': '9999px',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'card-md': '0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.07)',
        'card-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.08)',
        'card-dark': '0 4px 12px 0 rgba(0, 0, 0, 0.4)',
      },
    },
  },
  plugins: [],
}