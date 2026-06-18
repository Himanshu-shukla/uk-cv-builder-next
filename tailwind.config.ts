import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 24px 70px rgba(26, 18, 39, 0.08)',
      },
      colors: {
        ink: '#190829',
        muted: '#687386',
        paper: '#F6F3EE',
        brand: '#2A0B3F',
        hot: '#F21B7F',
      },
      fontFamily: {
        inter: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
