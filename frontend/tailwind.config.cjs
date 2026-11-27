import { defineConfig } from 'tailwindcss';

export default defineConfig({
  content: ['./src/**/*.{js,ts,jsx,tsx}', './index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Existing palette (CSS variables)
        'bg-dark': 'var(--color-bg-dark)',
        emerald: 'var(--color-emerald)',
        cyan: 'var(--color-cyan)',
        // CPCB AQI colors
        'aqi-good': '#00B050',
        'aqi-satisfactory': '#92D050',
        'aqi-moderate': '#F7D117',
        'aqi-poor': '#FF9F1C',
        'aqi-very-poor': '#E5383B',
        'aqi-severe': '#9B1D20',
      },
    },
  },
  plugins: [],
});