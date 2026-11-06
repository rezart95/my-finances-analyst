module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cobalt Scan palette: cheque-ink navy, blue-white paper, coral signal
        ink: {
          950: '#08112B',
          900: '#0B1738',
          800: '#0F1E4A',
          700: '#162A5E',
          600: '#23407F',
          500: '#3D5A9A',
          400: '#6F86BE',
          300: '#9FB0D8',
          200: '#C6D1EC',
          100: '#E3E9F7',
        },
        paper: {
          DEFAULT: '#EEF2FB',
          light: '#F7F9FD',
          rule: '#CCD6EC',
        },
        // Coral marks what was read or is active, nothing else
        signal: {
          DEFAULT: '#FF6B57',
          dark: '#B8382A',
          tint: '#FFE1DB',
        },
      },
      fontFamily: {
        display: ['"Schibsted Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        figure: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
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
          '0%': { boxShadow: '0 0 0 0 rgba(255,107,87,0)' },
          '35%': { boxShadow: '0 0 0 5px rgba(255,107,87,0.4)' },
          '100%': { boxShadow: '0 0 0 0 rgba(255,107,87,0)' },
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
