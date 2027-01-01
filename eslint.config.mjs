import js from "@eslint/js"
import next from "@next/eslint-plugin-next"
import hooks from "eslint-plugin-react-hooks"
import { defineConfig, globalIgnores } from "eslint/config"
import ts from "typescript-eslint"

export default defineConfig(
  globalIgnores([
    ".next/**",
    "out/**",
    ".pnpm-store/**",
    "next-env.d.ts",
    "packages/*/dist/**",
    "public/integrations/**",
  ]),
  js.configs.recommended,
  { files: ["**/*.{ts,tsx}"], extends: [ts.configs.recommended] },
  { files: ["src/**/*.{ts,tsx}"], extends: [hooks.configs.flat.recommended] },
  { files: ["src/**/*.{ts,tsx}"], extends: [next.configs["core-web-vitals"]] },
)
