import { defineConfig } from "vite";
import { listeEinsetzen } from "./src/liste-vorab";

export default defineConfig({
  // Mat-Bot antwortet beim Entwickeln aus „npm run dev:bot“
  server: { proxy: { "/api": "http://localhost:8787" } },
  plugins: [
    {
      name: "liste-vorab",
      transformIndexHtml: (html) => listeEinsetzen(html),
    },
  ],
});
