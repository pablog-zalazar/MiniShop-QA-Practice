import js from "@eslint/js";
import tseslint from "typescript-eslint";
import playwright from "eslint-plugin-playwright";

export default [
    {
        ignores: [
            "node_modules",
            "playwright-report",
            "test-results",
            "eslint.config.mjs",
        ],
    },

    js.configs.recommended,

    ...tseslint.configs.recommended,

    {
        files: ["**/*.ts"],
        languageOptions: {
            parserOptions: {
                project: "./tsconfig.json",
            },
        },
        rules: {
            "@typescript-eslint/no-floating-promises": "error",
            //"@typescript-eslint/no-unused-vars": "warn",
        },
    },

    {
        files: ["tests/**/*.ts"],
        plugins: {
            playwright,
        },
        rules: {
            ...playwright.configs.recommended.rules,
        },
    },
];