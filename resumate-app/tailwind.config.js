/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#070913',
        surface: 'rgba(15, 20, 42, 0.75)',
        surfaceBorder: 'rgba(139, 92, 246, 0.25)',
        electricPurple: '#8B5CF6',
        neonBlue: '#3B82F6',
        cyberCyan: '#06B6D4',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        heading: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-purple': '0 0 35px rgba(139, 92, 246, 0.45)',
        'glow-blue': '0 0 35px rgba(59, 130, 246, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', filter: 'drop-shadow(0 0 15px rgba(139,92,246,0.5))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 25px rgba(59,130,246,0.8))' },
        }
      }
    },
  },
  plugins: [],
}
