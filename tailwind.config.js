const shades = (g, keys) => Object.fromEntries(keys.map((k) => [k, `rgb(var(--${g}-${k}) / <alpha-value>)`]));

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
      // الألوان عبر متغيرات CSS حتى تتغير لحظياً من لوحة الإدارة (القيم الافتراضية في global.css)
      colors: {
        navy: shades('navy', [950, 900, 800, 700]),
        brand: shades('brand', [50, 100, 200, 500, 600, 700]),
        mint: shades('mint', [50, 100, 200, 500, 600, 700]),
        snow: 'rgb(var(--snow) / <alpha-value>)',
      },
    },
  },
  plugins: [],
};
