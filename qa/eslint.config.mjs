import js from "@eslint/js";
import tseslint from "typescript-eslint";

// Apply TypeScript project parserOptions only to TS files to avoid including this JS config file
export default [
    js.configs.recommended,
    ...tseslint.configs.recommendedTypeChecked,
    {
        // Global rules (non-type-checked)
        rules: {
            "@typescript-eslint/no-floating-promises": "error", // evita olvidarte un await. Muy recomendable.
            "@typescript-eslint/no-unused-vars": "warn", // te avisa si declaraste una variable y nunca la usaste.
            "no-console": "warn" // opcional, pero ayuda a evitar dejar console.log() olvidados.
        },
    },
    // Only apply project-level parserOptions to TypeScript source files
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            parserOptions: {
                project: "./tsconfig.json",
            },
        },
    },
];