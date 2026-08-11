import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FAF8F5',
          100: '#F7F5F0',
          200: '#EDE9E1',
        },
        surface: '#FFFFFF',
        luxury: {
          dark: '#1C1C1A',
          muted: '#6B6963',
          wood: '#8A6A4A',
          woodDark: '#62472F',
          border: '#E5E1D8',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['var(--font-manrope)', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
