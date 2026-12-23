import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";
import ts from "typescript-eslint";

export default ts.config(
  { ignores: ["dist/", ".wrangler/", "docs/", "werkzeuge/stadt/ausgabe/"] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  prettier,
);
