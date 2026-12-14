import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { ROLL_NUMBER, APP_NAME } from "./src/config.js";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "inject-roll-number-title",
      transformIndexHtml(html) {
        return html.replace(
          /__PAGE_TITLE__/g,
          `${APP_NAME} | ${ROLL_NUMBER}`
        );
      },
    },
  ],
});
