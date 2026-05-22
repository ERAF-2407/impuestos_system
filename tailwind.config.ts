import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    // "./node_modules/flowbite/**/*.js", esto es para los estilos de la libreria preguntar antes de descomentar
  ],

  theme: {
    extend: {
      screens: {
        xs: "400px",
        sm: "600px",
        md: "768px",
        lg: "992px",
        xl: "1200px",
        "2xl": "1400px",
      },
      colors: {
        //Color pricipal de nav, tablas y algunos botones
        "blue-900": "#2b4b7b",
        // Color de botones pricipales y color de letras principales
        "red-500": "#ef6b48",
        // Color de nav y tablas mas opacos
        "slate-500": "#57708c",
        
        "stone-320": "#d5d2cd",
        "slate-350": "#c8d0d8",
        "white-fff": "#fcfffe",
        "stone-250": "#e8e6dc",
        "stone-101": "#eef4ea",
        "green-112": "#33bc23",
        "lime-650": "#3cb521",
      },

      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        montserrat: ["Montserrat", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  backgroundImage: {
    "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
    "gradient-conic":
      "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
  },

  plugins: [],
};
export default config;
