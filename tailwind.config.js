/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        editorial: ['"Instrument Serif"', 'Georgia', 'serif'],
        serifHero: ['"Playfair Display"', '"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: 'rgb(var(--sd-canvas) / <alpha-value>)',
        surface: 'rgb(var(--sd-surface) / <alpha-value>)',
        inset: 'rgb(var(--sd-inset) / <alpha-value>)',
        rule: {
          DEFAULT: 'rgb(var(--sd-rule) / <alpha-value>)',
          strong: 'rgb(var(--sd-rule-strong) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--sd-ink) / <alpha-value>)',
          secondary: 'rgb(var(--sd-ink-secondary) / <alpha-value>)',
          muted: 'rgb(var(--sd-ink-muted) / <alpha-value>)',
        },
        moss: {
          DEFAULT: 'rgb(var(--sd-moss) / <alpha-value>)',
          hover: 'rgb(var(--sd-moss-hover) / <alpha-value>)',
          text: 'rgb(var(--sd-moss-text) / <alpha-value>)',
          tint: 'rgb(var(--sd-moss-tint) / <alpha-value>)',
          border: 'rgb(var(--sd-moss-border) / <alpha-value>)',
          ink: 'rgb(var(--sd-moss-ink) / <alpha-value>)',
        },
        copper: {
          DEFAULT: 'rgb(var(--sd-copper) / <alpha-value>)',
          hover: 'rgb(var(--sd-copper-hover) / <alpha-value>)',
          text: 'rgb(var(--sd-copper-text) / <alpha-value>)',
          tint: 'rgb(var(--sd-copper-tint) / <alpha-value>)',
          border: 'rgb(var(--sd-copper-border) / <alpha-value>)',
          ink: 'rgb(var(--sd-copper-ink) / <alpha-value>)',
        },
        terracotta: {
          DEFAULT: 'rgb(var(--sd-terracotta) / <alpha-value>)',
          hover: 'rgb(var(--sd-terracotta-hover) / <alpha-value>)',
          text: 'rgb(var(--sd-terracotta-text) / <alpha-value>)',
          tint: 'rgb(var(--sd-terracotta-tint) / <alpha-value>)',
          border: 'rgb(var(--sd-terracotta-border) / <alpha-value>)',
          ink: 'rgb(var(--sd-terracotta-ink) / <alpha-value>)',
        },
        steel: {
          DEFAULT: 'rgb(var(--sd-steel) / <alpha-value>)',
          text: 'rgb(var(--sd-steel-text) / <alpha-value>)',
          tint: 'rgb(var(--sd-steel-tint) / <alpha-value>)',
          border: 'rgb(var(--sd-steel-border) / <alpha-value>)',
          ink: 'rgb(var(--sd-steel-ink) / <alpha-value>)',
        },
      },
      boxShadow: {
        soft: '0 14px 36px -14px rgb(var(--sd-ink) / 0.10)',
        overlay: '0 20px 44px -12px rgba(20, 21, 19, 0.28)',
      },
    },
  },
  plugins: [],
};
