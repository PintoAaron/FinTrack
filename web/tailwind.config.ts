import type { Config } from 'tailwindcss'

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx, js, jsx}',
    './components/**/*.{ts,tsx, js, jsx}',
    './app/**/*.{ts,tsx, js, jsx}',
    './src/**/*.{ts,tsx, js, jsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
      colors: {
        default: '#172B4D',
        primary: '#00695C',
        secondary: '#F7FAFC',
        info: '#11CDEF',
        success: '#2DCE89',
        danger: '#F5365C',
        warning: '#FB6340',
        active: '#EBFFFD',
        textc: '#525F7F',
        switch: '#D9E4FF',
        destructive: {
          DEFAULT: '#F5365C',
          foreground: '#FFFFFF',
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config

export default config
