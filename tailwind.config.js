/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"SF Pro Text"', '"SF Pro Display"', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        'hiking-red-light': '#fdb2b2',
        'hiking-red-border': '#ff4149',
        'hiking-gray': '#f3f3f3',
      },
      fontSize: {
        base: '0.9rem',
      }
    },
  },
  plugins: [],
}

