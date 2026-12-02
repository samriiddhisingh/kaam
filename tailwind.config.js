/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF9F6",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#0C1B2A",
          700: "#243B4E",
          600: "#3C5265",
          500: "#5C6E7E",
          400: "#8492A0",
          300: "#AEB8C2",
        },
        line: "#E8E5DE",
        linen: "#F3F1EC",
        accent: {
          DEFAULT: "#0E9F6E",
          700: "#0A7F58",
          600: "#0B8C60",
          light: "#E7F6EF",
          tint: "#F2FBF7",
        },
        warn: {
          DEFAULT: "#B45309",
          light: "#FDF3E7",
        },
        danger: {
          DEFAULT: "#B42318",
          light: "#FEF3F2",
        },
        info: {
          DEFAULT: "#1D4ED8",
          light: "#EFF4FF",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        display: ['"Instrument Serif"', "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(12, 27, 42, 0.04), 0 8px 24px -16px rgba(12, 27, 42, 0.18)",
        card: "0 1px 3px rgba(12, 27, 42, 0.04), 0 18px 40px -28px rgba(12, 27, 42, 0.28)",
        lift: "0 24px 60px -30px rgba(12, 27, 42, 0.35)",
        ring: "0 0 0 1px rgba(12, 27, 42, 0.06)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      maxWidth: {
        "8xl": "1200px",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fade: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        blink: {
          "0%, 80%, 100%": { opacity: "0.25", transform: "translateY(0)" },
          "40%": { opacity: "1", transform: "translateY(-2px)" },
        },
      },
      animation: {
        rise: "rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        fade: "fade 0.4s ease both",
        "toast-in": "toast-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.6s infinite",
        blink: "blink 1.2s infinite",
      },
    },
  },
  plugins: [],
};
