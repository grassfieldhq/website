import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["site/dist/**", "site/preview/**"] },
  js.configs.recommended,
  { files: ["site/src/*.js"], languageOptions: { sourceType: "script", globals: globals.browser } },
  // The tools run in Node, and hand functions to the pages they open.
  { files: ["site/tools/*.mjs"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
