module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Security Print palette: intaglio ink on tinted security paper
        ink: {
          950: '#081A17',
          900: '#0B231F',
          800: '#0E2B26',
          700: '#143A33',
          600: '#1F5C4F',
          500: '#3A7A69',
          400: '#5E9C8A',
          300: '#9FD3BF',
          200: '#C4E3D6',
          100: '#E1F0E9',
        },
        paper: {
          DEFAULT: '#EAF2EE',
          light: '#F5F9F7',
          rule: '#C9DAD2',
        },
        serial: {
          DEFAULT: '#B8323A',
          dark: '#93242B',
          tint: '#F6DADA',
        },
      },
      fontFamily: {
        display: ['Archivo', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        figure: ['"Martian Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-4%)', opacity: '0' },
          '8%': { opacity: '1' },
          '92%': { opacity: '1' },
          '100%': { transform: 'translateY(104%)', opacity: '0' },
        },
        // Field boxes are always visible; the stamp is a one-time ink flash.
        stamp: {
          '0%': { boxShadow: '0 0 0 0 rgba(184,50,58,0)' },
          '35%': { boxShadow: '0 0 0 5px rgba(184,50,58,0.32)' },
          '100%': { boxShadow: '0 0 0 0 rgba(184,50,58,0)' },
        },
      },
      animation: {
        scan: 'scan 1.6s cubic-bezier(0.16, 1, 0.3, 1) 0.25s',
        stamp: 'stamp 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
