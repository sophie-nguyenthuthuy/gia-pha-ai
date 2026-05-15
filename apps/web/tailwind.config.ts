import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Sans cho Quốc Ngữ, Han cho Hán–Nôm (Noto Serif TC fallback HK→JP)
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        han: ['"Noto Serif TC"', '"Noto Serif SC"', 'serif'],
      },
      colors: {
        // Màu mực tàu trên giấy điều — phù hợp giao diện đọc gia phả
        ink: '#1a1a1a',
        paper: '#f8f1de',
        vermilion: '#c1272d',
      },
    },
  },
  plugins: [],
};
export default config;
