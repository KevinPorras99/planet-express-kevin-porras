/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pe: {
          green: '#2A7D6B',
          'green-dark': '#1A5A4A',
          'green-light': '#3DAF96',
          red: '#CC2200',
          'red-dark': '#991A00',
          yellow: '#F5C518',
          'yellow-dark': '#D4A017',
          dark: '#0D1117',
          'dark-2': '#161B22',
          'dark-3': '#21262D',
          'dark-4': '#2D333B',
          light: '#E6EDF3',
          muted: '#7D8590',
        }
      },
      fontFamily: {
        display: ['"Exo 2"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(61,175,150,0.4)' },
          '50%': { boxShadow: '0 0 20px rgba(61,175,150,0.8)' },
        }
      }
    },
  },
  plugins: [],
}
