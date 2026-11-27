module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './src/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
    './public/**/*.html',
  ],
  darkMode: 'class', // enable class strategy for dark mode
  theme: {
    extend: {
      colors: {
        // Primary palette
        'tulsi-green': '#1F7A5C',
        'neem-deep': '#14533F',
        'neel-indigo': '#2B3A67',
        'haldi-saffron': '#F2A93B',
        // Background / surface
        'subah-dhundh': '#F4F7F6',
        'safed-cloud': '#FFFFFF',
        'raat-dhuaan': '#0E1A1F',
        // Text
        'koyla-charcoal': '#1B2528',
        'rakh-grey': '#5E6B70',
        // AQI colors (CPCB)
        'aqi-good': '#00B050',
        'aqi-satisfactory': '#92D050',
        'aqi-moderate': '#F7D117',
        'aqi-poor': '#FF9F1C',
        'aqi-very-poor': '#E5383B',
        'aqi-severe': '#9B1D20',
      },
      // Additional spacing / border radius can be added here if needed
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
