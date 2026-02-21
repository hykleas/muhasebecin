/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/hooks/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#020817",
          light: "#f5f5f7"
        },
        foreground: {
          DEFAULT: "#e5e7eb"
        },
        primary: {
          DEFAULT: "#0f172a",
          foreground: "#e5e7eb"
        },
        accent: {
          DEFAULT: "#1e293b"
        },
        destructive: {
          DEFAULT: "#b91c1c"
        }
      },
      borderRadius: {
        lg: "0.6rem",
        md: "0.45rem",
        sm: "0.25rem"
      }
    }
  },
  plugins: []
};

