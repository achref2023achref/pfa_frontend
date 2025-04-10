import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

// Extend the default Next.js config
const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Add your custom rule overrides to disable everything
  {
    rules: {
      "no-unused-vars": "off",
      "react/prop-types": "off",
      "react/jsx-uses-react": "off",
      // Disable all other rules here
    },
  },
];

export default eslintConfig;
