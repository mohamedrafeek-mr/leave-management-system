/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1B2A4A",       // deep navy - primary
        lagoon: "#0F8B8D",    // teal accent - primary actions
        amber: "#F2A65A",     // pending / warning
        coral: "#E4572E",     // reject / danger
        approved: "#2E9E5B",  // approved / success
        canvas: "#F7F7F3",    // page background
        slate: "#3C4858",     // body text
        mist: "#E7E9E4",      // borders / dividers
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
