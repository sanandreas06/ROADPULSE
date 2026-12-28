import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101d2b',
          deep: '#0b1520',
          2: '#17293a',
          3: '#1f3549',
        },
        teal: {
          brand: '#16a77a',
          dark: '#0b8c67',
          soft: '#e8f7f1',
          glow: '#4fddb0',
        },
        canvas: '#f5f7f8',
        ink: '#1c2b38',
        muted: '#6e7e8a',
        line: '#e6ecee',
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 28px rgba(16, 29, 43, 0.045)',
        'card-hover': '0 14px 36px rgba(16, 29, 43, 0.08)',
        'teal-glow': '0 6px 20px rgba(22, 167, 122, 0.28)',
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};

export default config;
