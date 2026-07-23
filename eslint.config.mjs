import { createRequire } from "module";
const require = createRequire(import.meta.url);

// eslint-config-next exports a flat config array in Next.js 15
const nextConfig = require("eslint-config-next");
const nextTsConfig = require("eslint-config-next/typescript");

/**
 * Waypoint ESLint Configuration (ESLint 9 flat config)
 */
const eslintConfig = [
  // Next.js core web vitals + TypeScript rules
  ...Object.values(nextConfig),
  ...Object.values(nextTsConfig),

  // Custom rules
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },

  // Ignore patterns
  {
    ignores: [".next/**/*", "node_modules/**/*", "out/**/*"],
  },
];

export default eslintConfig;
