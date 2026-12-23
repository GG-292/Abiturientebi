import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // UI is built from shadcn components only. Need a new one? npx shadcn add <name>
    files: ["src/**/*.tsx"],
    ignores: ["src/components/ui/**"],
    rules: {
      "react/forbid-elements": ["error", {
        forbid: [
          "button", "input", "select", "option", "textarea", "label", "fieldset", "legend", "datalist",
          "details", "summary", "dialog", "progress", "meter", "table", "hr",
        ].map((element) => ({ element, message: "Use the shadcn component from @/components/ui." })),
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
