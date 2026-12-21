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
          100: '#E1E9F4',
          200: '#C3D3E9',
          300: '#9AB4D8',
          400: '#6D90C2',
          500: '#466DA5',
          600: '#2E5285',
          700: '#203E63',
          800: '#1A3455',
          900: '#142B4A',
          950: '#0C1B30',
        },
        saffron: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#F7A34D',
          500: '#F28C28',
          600: '#D97316',
          700: '#B5570E',
          800: '#8F4312',
          900: '#723612',
        },
        indiaGreen: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#18A866',
          600: '#138A52',
          700: '#107043',
          800: '#0E5836',
          900: '#0B462C',
        },
        semantic: {
          bg: '#F6F8FB',
          textPrimary: '#172337',
          textSecondary: '#667085',
          border: '#E4E8EF',
          success: '#168653',
          warning: '#D99022',
          error: '#D64545',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'var(--font-plus-jakarta)',
          'var(--font-noto-sans)',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        display: [
          'var(--font-plus-jakarta)',
          'var(--font-inter)',
          'var(--font-noto-sans)',
          'system-ui',
          'sans-serif',
        ],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xl: '0.75rem',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(20, 43, 74, 0.04), 0 4px 16px -4px rgba(20, 43, 74, 0.06)',
        elevated: '0 8px 28px -6px rgba(20, 43, 74, 0.12)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
