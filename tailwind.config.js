/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
    './storage/framework/views/*.php',
    './resources/views/**/*.blade.php',
    './resources/js/**/*.tsx',
    './resources/js/**/*.ts',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#477495',
        secondary: '#63A3B4',
        muted: '#92ABB1',
        accent: '#CC6058',
        'deep-accent': '#8B4263',
        ink: '#51395B',
        'ink-strong': '#34233C',
        'text-muted': '#556D75',
        mist: {
          bg: '#F2F6F8',
          surface: '#FAFDFE',
          alt: '#E8EFF3',
          line: '#D4E0E5',
        },
      },
      fontFamily: {
        cinzel: ['Cinzel', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '6px',
        lg: '8px',
      },
      boxShadow: {
        mist: '0 2px 10px rgba(81, 57, 91, 0.05)',
        'mist-lg': '0 10px 30px rgba(81, 57, 91, 0.10)',
      },
    },
  },
  plugins: [],
};
