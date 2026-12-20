const c = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { bg: c('bg'), surface: c('surface'), line: c('line'), ink: c('ink'), muted: c('muted'),
        inbound: c('in'), outbound: c('out'), bad: c('bad'), ok: c('ok') },
      fontFamily: { sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'] },
      borderRadius: { DEFAULT: '4px', md: '6px' },
    },
  },
  plugins: [],
};
