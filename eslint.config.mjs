import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "build/**",
      "dist/**",
      "out/**",
      "public/runtime-assets/3*/**",
      "public/runtime-assets/monaco/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;
