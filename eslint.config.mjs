import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

// Locale-aware navigation: internal links/redirects must keep the active locale (docs/I18N.md).
const NAVIGATION_RULES = [
  {
    name: "next/link",
    message: "Use Link from @/i18n/navigation (keeps the locale prefix).",
  },
  {
    name: "next/navigation",
    importNames: ["redirect", "permanentRedirect", "useRouter", "usePathname"],
    message: "Use the locale-aware equivalents from @/i18n/navigation.",
  },
];
const MOCK_PATTERN = {
  group: ["@/data/mock", "@/data/mock/*"],
  message: "UI must not import mock data. Use services (src/services) over repositories.",
};
const STORAGE_MESSAGE = "Web Storage is accessed only through src/lib/browser-store.ts (D-020).";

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
  // Architecture rules: UI never imports mock records (AGENTS.md → Data management); internal
  // navigation is locale-aware.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/data/**"],
    rules: {
      "no-restricted-imports": ["error", { paths: NAVIGATION_RULES, patterns: [MOCK_PATTERN] }],
    },
  },
  // Outside the locale tree (global 404) next/navigation is the right import.
  {
    files: ["src/app/global-not-found.tsx", "src/i18n/**"],
    rules: { "no-restricted-imports": "off" },
  },
  // Single persistence module (DECISION_LOG D-020).
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/browser-store.ts", "src/**/*.test.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "localStorage", message: STORAGE_MESSAGE },
        { name: "sessionStorage", message: STORAGE_MESSAGE },
      ],
      "no-restricted-properties": [
        "error",
        { object: "window", property: "localStorage", message: STORAGE_MESSAGE },
        { object: "window", property: "sessionStorage", message: STORAGE_MESSAGE },
      ],
    },
  },
  // R3F mutates imperative Three.js resources (materials, uniforms, cameras) inside useFrame —
  // the documented pattern. They are GPU resources, not React state (DECISION_LOG D-016).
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
