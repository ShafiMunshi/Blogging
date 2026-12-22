import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef3f9',
          100: '#d7e2f0',
          200: '#b3c8e2',
          300: '#82a5cf',
          400: '#537eb8',
          500: '#355f9a',
          600: '#274b7f',
          700: '#1d3a66',
          800: '#152b4d',
          900: '#0f1e36',
          950: '#0a1426',
        },
        brand: {
          red: '#C81E1E',
          redHover: '#A91717',
          navy: '#0F1E36',
          navyLight: '#172C4D',
          surface: '#F8F9FA',
        },
      },
      fontFamily: {
        sans: ['var(--font-noto-bengali)', 'var(--font-hind-siliguri)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-hind-siliguri)', 'var(--font-noto-bengali)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [typography],
};

export default config;
