/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        core: {
          navy: '#060D1F',
          deep: '#0B132B',
          glow: '#12234A',
          canvas: '#F7F6F2',
          ink: '#141413',
          muted: '#57554F',
          sky: '#38BDF8',
        },
      },
      fontFamily: {
        'ar-display': ['"Alexandria"', 'system-ui', 'sans-serif'],
        'ar-body': ['"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Alexandria"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
