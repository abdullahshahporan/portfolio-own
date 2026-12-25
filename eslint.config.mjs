import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "**/.next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The design handoff kits are kept next to the app locally but are not part of the repository.
    "ShahPoran_3D_Portfolio_Kit/**",
    "ShahPoran_Cinematic_Kit/**",
  ]),
]);

export default eslintConfig;
