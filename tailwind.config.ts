import type { Config } from 'tailwindcss';

/**
 * God's Tribe Church – Brand tokens
 *
 * Pulled verbatim from "GT Brand Guidelines 2027.pdf" (pages 6 & 7).
 *
 *  PRIMARY
 *    Ink     #0D0A09   RGB 13,10,9     – text, deep contrast
 *    Navy    #22303B   RGB 34,48,59    – brand dark
 *    Stone   #CAC6BF   RGB 202,198,191 – warm grey
 *    Sand    #E3D4BF   RGB 227,212,191 – warm cream
 *    Paper   #F2F2F2   RGB 242,242,242 – page background
 *
 *  SECONDARY
 *    Brick   #A3291C   RGB 163,41,28   – accent (used sparingly)
 *    Grey    #EBEBEB   RGB 235,235,235 – borders, dividers
 *    White   #FFFFFF
 */

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0D0A09',
          50:  '#f5f4f3',
          100: '#e6e3e1',
          200: '#cdc6c2',
          300: '#a89e98',
          400: '#7c726c',
          500: '#534b46',
          600: '#3a322d',
          700: '#26201d',
          800: '#1a1614',
          900: '#0D0A09',
        },
        navy: {
          DEFAULT: '#22303B',
          50:  '#f2f4f6',
          100: '#e3e7eb',
          200: '#bfc8d1',
          300: '#8e9ba9',
          400: '#5d6e80',
          500: '#3c4d5e',
          600: '#2b3b4b',
          700: '#22303B', // brand navy
          800: '#1a242c',
          900: '#11181d',
        },
        stone: {
          DEFAULT: '#CAC6BF',
          50:  '#fafaf9',
          100: '#f3f1ee',
          200: '#e6e2dc',
          300: '#d8d3cb',
          400: '#CAC6BF', // brand stone
          500: '#a8a298',
          600: '#7f7a72',
          700: '#5d5851',
          800: '#3f3b37',
          900: '#27241f',
        },
        sand: {
          DEFAULT: '#E3D4BF',
          50:  '#fbf8f3',
          100: '#f5ede0',
          200: '#ecdfca',
          300: '#E3D4BF', // brand sand
          400: '#cbb693',
          500: '#a7906a',
          600: '#7f6e50',
          700: '#5b4f39',
          800: '#3b3325',
          900: '#221d15',
        },
        paper: '#F2F2F2',
        brick: {
          DEFAULT: '#A3291C',
          50:  '#fbf1ef',
          100: '#f5dcd7',
          200: '#e7a89e',
          300: '#d6766a',
          400: '#bf4a3a',
          500: '#A3291C', // brand brick
          600: '#841f15',
          700: '#651711',
          800: '#46100c',
          900: '#2a0907',
        },
      },
      fontFamily: {
        // SF Pro Text (primary) — system stack on Apple, fall back to Inter/system-ui elsewhere
        sans: [
          '"SF Pro Text"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Inter"',
          '"Segoe UI"',
          'system-ui',
          'sans-serif',
        ],
        // Helvetica Bold (secondary) for headlines
        display: [
          'Helvetica',
          '"Helvetica Neue"',
          '"Arial Black"',
          'Arial',
          'sans-serif',
        ],
      },
      letterSpacing: {
        widest: '0.22em', // matches the "G O D ' S  T R I B E  C H U R C H" lockup
      },
      boxShadow: {
        card: '0 1px 2px rgba(13,10,9,0.04), 0 1px 1px rgba(13,10,9,0.03)',
        lift: '0 12px 28px rgba(34,48,59,0.10)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
export default config;
