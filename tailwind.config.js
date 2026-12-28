/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#f4f2ed",
        ink: "#171719",
        muted: "#6e6b70",
        line: "rgba(23, 23, 25, 0.13)",
        violet: "#7456d8",
        "violet-dark": "#563ab5",
        white: "#fff",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        serif: ["Georgia", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "eyebrow": ["10px", { letterSpacing: "0.16em", fontWeight: "750", textTransform: "uppercase" }],
        "h1": ["clamp(58px, 7.3vw, 94px)", { lineHeight: "0.94", letterSpacing: "-0.078em", fontWeight: "680" }],
        "h2": ["clamp(36px, 4.8vw, 58px)", { lineHeight: "1.02", letterSpacing: "-0.065em", fontWeight: "650" }],
        "hero-copy": ["17px", { lineHeight: "1.75" }],
        "card-title": ["20px", { letterSpacing: "-0.04em" }],
        "step-title": ["16px", { letterSpacing: "-0.03em" }],
        "callout-title": ["28px", { letterSpacing: "-0.05em" }],
      },
      borderRadius: {
        "full-ish": "9999px",
        card: "18px",
        step: "18px",
        callout: "22px",
        endpoint: "22px",
        copyrow: "12px",
        brandmark: "10px",
        floatTag: "13px",
      },
      spacing: {
        "11": "44px",
        "12": "48px",
        "13": "52px",
      },
      boxShadow: {
        "primary": "0 8px 22px rgba(23,23,25,0.11)",
        "primary-hover": "0 12px 28px rgba(116,86,216,0.2)",
        "orbit": "0 0 0 6px rgba(116,86,216,0.11)",
        "tag": "0 12px 40px rgba(23,23,25,0.07)",
        "callout-glow": "radial-gradient(circle, rgba(116,86,216,0.33), transparent 68%)",
      },
      animation: {
        "reveal": "reveal 0.7s cubic-bezier(0.23, 1, 0.32, 1) forwards",
      },
      keyframes: {
        reveal: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
}
