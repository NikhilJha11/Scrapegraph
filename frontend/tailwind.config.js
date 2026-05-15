/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#16202A",
        ember: "#E76F51",
        sand: "#F6F1E9",
        moss: "#2A9D8F",
        oat: "#FAF7F2",
      },
      boxShadow: {
        float: "0 24px 60px rgba(22, 32, 42, 0.12)",
      },
      borderRadius: {
        panel: "24px",
      },
    },
  },
  plugins: [],
};
