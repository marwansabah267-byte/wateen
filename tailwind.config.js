/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        light: ['IBMPlexSansArabic_300Light'],
        sans: ['IBMPlexSansArabic_400Regular'],
        medium: ['IBMPlexSansArabic_500Medium'],
        semibold: ['IBMPlexSansArabic_600SemiBold'],
        bold: ['IBMPlexSansArabic_700Bold'],
      },
      colors: {
        navy: { 950: '#0B1120', 900: '#0F172A', 800: '#1E293B', 700: '#334155' },
        brand: { 50: '#EEF3FF', 100: '#DCE6FD', 200: '#B9CCFB', 500: '#2F54C8', 600: '#1E40AF', 700: '#1E3A8A' },
        mint: { 50: '#ECFDF5', 100: '#D1FAE5', 200: '#A7F3D0', 500: '#10B981', 600: '#059669', 700: '#047857' },
        snow: '#F8FAFC',
      },
    },
  },
  plugins: [],
};
