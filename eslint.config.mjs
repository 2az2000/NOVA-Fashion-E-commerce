import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const THREE_ALLOWED = [
  "src/features/hero/scene/**",
  "src/features/garments/**",
  "src/features/studio/**",
  "src/config/quality.ts",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  // Architecture rule: UI never imports mock records (AGENTS.md → Data management).
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/data/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/data/mock", "@/data/mock/*"],
              message: "UI must not import mock data. Use repositories via @/data/homepage.",
            },
          ],
        },
      ],
    },
  },
  // Architecture rule: Three.js stays inside 3D feature folders (code-split chunk).
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [...THREE_ALLOWED, "src/data/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/data/mock", "@/data/mock/*"],
              message: "UI must not import mock data. Use repositories via @/data/homepage.",
            },
            {
              group: ["three", "three/*", "@react-three/*"],
              message:
                "Three.js / R3F may only be imported in hero/scene, garments or studio (lazy 3D chunk).",
            },
          ],
        },
      ],
    },
  },
  // R3F mutates imperative Three.js resources (materials, uniforms, cameras) inside useFrame —
  // the documented pattern. They are GPU resources, not React state (DECISION_LOG D-016).
  {
    files: THREE_ALLOWED,
    rules: { "react-hooks/immutability": "off" },
  },
  // CLI scripts report progress on stdout.
  {
    files: ["scripts/**"],
    rules: { "no-console": "off" },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
