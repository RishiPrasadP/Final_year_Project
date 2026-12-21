import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/context/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        navy: {
          50: '#F1F5F9',
          100: '#E2E9F3',
          200: '#C5D4E8',
          300: '#9BB4D6',
          400: '#6D90C0',
          500: '#466DA5',
          600: '#2E5285',
          700: '#1E3A5F',
          800: '#162E4E',
          900: '#10243E',
          950: '#091526',
        },
        saffron: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#F69D48',
          500: '#E87F1E',
          600: '#C86612',
          700: '#A34F0B',
          800: '#823E0D',
          900: '#66310E',
        },
        indiaGreen: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#169C60',
          600: '#127E4D',
          700: '#0E663E',
          800: '#0B5031',
          900: '#083D25',
        },
        semantic: {
          bg: '#F8FAFC',
          textPrimary: '#0F1C2E',
          textSecondary: '#5B6779',
          border: '#E2E8F0',
          success: '#127E4D',
          warning: '#B8720C',
          error: '#C53939',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'var(--font-noto-devanagari)',
          'var(--font-noto-tamil)',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        display: [
          'var(--font-inter)',
          'var(--font-noto-devanagari)',
          'var(--font-noto-tamil)',
          'system-ui',
          'sans-serif',
        ],
        tamil: ['var(--font-noto-tamil)', 'var(--font-inter)', 'sans-serif'],
        hindi: ['var(--font-noto-devanagari)', 'var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
        xl: '0.75rem',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(16, 36, 62, 0.04)',
        card: '0 1px 3px 0 rgba(16, 36, 62, 0.04), 0 4px 12px -4px rgba(16, 36, 62, 0.05)',
        elevated: '0 10px 28px -8px rgba(16, 36, 62, 0.14), 0 2px 6px -2px rgba(16, 36, 62, 0.06)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
