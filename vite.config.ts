import { defineConfig } from "vite";
import { listeEinsetzen } from "./src/liste-vorab";

export default defineConfig({
  plugins: [
    {
      name: "liste-vorab",
      transformIndexHtml: (html) => listeEinsetzen(html),
    },
  ],
});
