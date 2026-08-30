/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          950: '#020712',
          900: '#030c1b',
          850: '#05142b',
          800: '#0a1e3f',
          700: '#0f2b57',
          600: '#143b75',
          500: '#1b4f99',
        },
        aqua: {
          50: '#f0fdff',
          100: '#ccf8ff',
          200: '#99f1ff',
          300: '#55e6ff',
          400: '#00d2ff',
          500: '#00b4d8',
          600: '#0096c7',
          700: '#0077b6',
          800: '#023e8a',
          900: '#03045e',
        },
        cyanGlow: '#00f2fe',
        marineGlow: '#4facfe',
        emeraldAqua: '#00f5d4',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -3px rgba(0, 242, 254, 0.35)',
        'glow-aqua': '0 0 25px -4px rgba(0, 210, 255, 0.4)',
        'glow-emerald': '0 0 25px -4px rgba(0, 245, 212, 0.35)',
        'glass-card': '0 8px 32px 0 rgba(0, 10, 30, 0.37)',
      },
      backgroundImage: {
        'aqua-gradient': 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
        'ocean-card': 'linear-gradient(135deg, rgba(15, 43, 87, 0.6) 0%, rgba(5, 20, 43, 0.7) 100%)',
        'glass-dark': 'linear-gradient(135deg, rgba(10, 30, 63, 0.5) 0%, rgba(3, 12, 27, 0.8) 100%)',
        'glass-highlight': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
      },
      animation: {
        'pulse-subtle': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}
