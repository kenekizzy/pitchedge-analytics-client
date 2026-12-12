import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        pitch: {
          950: '#070b14',
          900: '#0d1424',
          800: '#131d33',
          700: '#1c2a48',
        },
      },
    },
  },
  plugins: [],
};

export default config;
