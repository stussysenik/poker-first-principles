import { defineConfig, presetUno, presetTypography } from 'unocss'

export default defineConfig({
  presets: [presetUno(), presetTypography()],
  theme: {
    colors: {
      felt: {
        950: '#0a1f1a',
        900: '#0e2a22',
        800: '#14382e',
        700: '#1b4a3c',
        600: '#237a5b',
      },
      gold: {
        300: '#f6d47c',
        400: '#eebc4d',
        500: '#d9a62e',
        600: '#b9861f',
      },
      ink: {
        950: '#0b0e13',
        900: '#12161d',
        800: '#1b212c',
        700: '#28303f',
      },
    },
    fontFamily: {
      display: ['"Sora", "Inter", system-ui, sans-serif'],
      body: ['"Inter", system-ui, sans-serif'],
      mono: ['"JetBrains Mono", ui-monospace, monospace'],
    },
  },
  shortcuts: {
    'btn-gold':
      'bg-gold-400 hover:bg-gold-300 text-ink-950 font-700 rounded-xl px-5 py-3 transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer',
    'btn-ghost':
      'border border-white/15 hover:border-white/35 hover:bg-white/5 text-white rounded-xl px-5 py-3 transition active:scale-95 cursor-pointer',
    'card-surface': 'bg-ink-900 border border-white/10 rounded-2xl',
    'chip': 'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-700 tracking-wide',
  },
})
