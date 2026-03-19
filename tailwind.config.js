/** @type {import('tailwindcss').Config} */
module.exports = {
  // NativeWind v4: point at every file that uses className
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
