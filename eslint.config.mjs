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
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react-hot-toast",
              message:
                "Use avisos desde @/lib/avisos (o AppToaster para el Toaster).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/lib/avisos.tsx", "src/components/auth/AppToaster.tsx"],
    rules: { "no-restricted-imports": "off" },
  },
]);

export default eslintConfig;
