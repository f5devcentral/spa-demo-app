import js from "@eslint/js"
import prettierConfig from "@vue/eslint-config-prettier"
import { defineConfigWithVueTs, vueTsConfigs } from "@vue/eslint-config-typescript"
import pluginCypress from "eslint-plugin-cypress"
import pluginVue from "eslint-plugin-vue"
import { globalIgnores } from "eslint/config"

export default defineConfigWithVueTs(
  globalIgnores(["dist/", "coverage/", "public/"]),
  js.configs.recommended,
  pluginVue.configs["flat/essential"],
  vueTsConfigs.base,
  vueTsConfigs.eslintRecommended,
  {
    // ESLint only checks TypeScript files that a config names explicitly.
    files: ["**/*.{ts,tsx,mts,cts,vue}"],
    rules: {
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { caughtErrors: "none" }],
    },
  },
  {
    files: ["cypress/e2e/**/*.{cy,spec}.{js,ts,jsx,tsx}"],
    extends: [pluginCypress.configs.recommended],
  },
  prettierConfig
)
