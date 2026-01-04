/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      fontSize: {
        'heading-1': ['24px', { lineHeight: '32px', fontWeight: '900'}],
        'heading-2': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'heading-3': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'heading-4': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'heading-5': ['12px', { lineHeight: '18px', fontWeight: '600' }],
        'subheading': ['12px', { lineHeight: '18px', fontWeight: '600' }],
      },
      colors: {
        primary: {
          DEFAULT: '#1c4233',
          50: '#f0f7f4',
          100: '#d4e9e1',
          200: '#a9d3c3',
          300: '#7ebda5',
          400: '#53a787',
          500: '#1c4233',
          600: '#16352a',
          700: '#112820',
          800: '#0b1b15',
          900: '#060e0b',
        },
        secondary: '#000000',
        background: {
          DEFAULT: '#f0fdf4', // Light green background
          card: '#ffffff',
        },
        text: {
          DEFAULT: '#1a1a1a',
          secondary: '#666666',
        },
        border: '#e5e5e5',
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        }
      }
    },
  },
  plugins: [],
}