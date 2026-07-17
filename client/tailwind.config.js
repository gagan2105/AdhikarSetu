/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F7F3EA',
        'paper-dim': '#EDE6D6',
        ink: '#211D17',
        'ink-soft': '#5B5548',
        green: '#0B5D3B',
        'green-deep': '#083F28',
        yellow: '#F0A202',
        'yellow-deep': '#C97F00',
        sky: '#3E7CB1',
        rust: '#B5502E'
      },
      fontFamily: {
        display: ['Teko', 'sans-serif'],
        sans: ['Hind', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      },
      borderRadius: {
        'post': '10px 10px 3px 3px'
      }
    },
  },
  plugins: [],
}
