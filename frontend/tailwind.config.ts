import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // 栖心核心色彩规范 (Wabi-Sabi / 新中式极简)
        rice: {
          DEFAULT: "#F2EAD3", // 糙米白 - 背景主色
          light: "#F8F3E8",
          dark: "#E8DFC5",
        },
        ink: {
          DEFAULT: "#2B2B2B", // 烟墨黑 - 文字与核心视觉
          light: "#4A4A4A",
          dark: "#1A1A1A",
        },
        incense: {
          DEFAULT: "#A89B82", // 沉香金 - 交互反馈
          light: "#C4B89F",
          dark: "#8D8069",
        },
        mist: {
          DEFAULT: "#D4CFC5", // 远山灰 - 辅助色
          light: "#E3DFD8",
          dark: "#B8B3A9",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      animation: {
        "breathe": "breathe 4s ease-in-out infinite",
        "ink-spread": "ink-spread 1.2s ease-out forwards",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.8" },
          "50%": { transform: "scale(1.05)", opacity: "1" },
        },
        "ink-spread": {
          "0%": { opacity: "0", filter: "blur(8px)" },
          "100%": { opacity: "1", filter: "blur(0px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
