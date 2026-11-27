module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        navy: '#0b1120',
        slate: '#0f172a',
        glass: '#162038',
        eco: '#4ade80',
        ecoLight: '#6ee7b7',
        sky: '#38bdf8',
        aqiGood: '#22c55e',
        aqiModerate: '#f59e0b',
        aqiPoor: '#ef4444',
      },
      borderRadius: {
        xl: '20px',
        lg: '16px',
      },
      boxShadow: {
        glass: '0 4px 30px rgba(0,0,0,0.5)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
};