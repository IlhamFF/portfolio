/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './*.html',
    './js/**/*.js',
  ],
  theme: {
    extend: {
      borderWidth: {
        '3': '3px',
      },
      aspectRatio: {
        'video': '16 / 9',
      },
      colors: {
        'snap-bg-primary': '#06080d',
        'snap-bg-secondary': '#0d121a',
        'snap-surface': '#131a26',
        'snap-text-primary': '#f4f6f8',
        'snap-text-secondary': '#9aa5b4',
        'snap-accent-primary': '#00e676',
        'snap-accent-secondary': '#00c853',
        'snap-accent-tertiary': '#ffeb3b',
        'snap-accent-quaternary': '#ffc107',
      },
      fontFamily: {
        'sans': ['Space Grotesk', 'Poppins', 'system-ui', 'sans-serif'],
        'display': ['Syne', 'Montserrat', 'sans-serif'],
        'mono': ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'snap-sm': '0 2px 8px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 230, 118, 0.08)',
        'snap-md': '0 8px 24px rgba(0, 0, 0, 0.4), 0 2px 6px rgba(0, 230, 118, 0.12)',
        'snap-lg': '0 16px 40px rgba(0, 0, 0, 0.5), 0 4px 12px rgba(0, 230, 118, 0.16)',
        'snap-xl': '0 24px 60px rgba(0, 0, 0, 0.65), 0 8px 24px rgba(0, 230, 118, 0.2)',
        'snap-glow': '0 0 28px rgba(0, 230, 118, 0.35), 0 0 8px rgba(0, 200, 83, 0.2)',
      },
      backgroundImage: {
        'snap-glass': 'linear-gradient(135deg, rgba(19, 26, 38, 0.72) 0%, rgba(10, 14, 22, 0.88) 100%)',
      },
      borderColor: {
        'snap-glass': 'rgba(255, 255, 255, 0.09)',
        'snap-glass-light': 'rgba(0, 230, 118, 0.18)',
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.snap-glass-effect': {
          'background': 'linear-gradient(135deg, rgba(19, 26, 38, 0.68) 0%, rgba(10, 14, 22, 0.82) 100%)',
          'backdrop-filter': 'blur(16px) saturate(160%)',
          '-webkit-backdrop-filter': 'blur(16px) saturate(160%)',
          'border': '1px solid rgba(255, 255, 255, 0.09)',
          'box-shadow': '0 12px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        },
        '.snap-text-gradient': {
          'background': 'linear-gradient(120deg, #00e676 0%, #69f0ae 48%, #ffc107 100%)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          'color': 'transparent',
        },
      });
    },
  ],
};
