import { globalIgnores } from "eslint/config";
import nextConfig from "eslint-config-next/core-web-vitals";

export default [
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "node_modules/**"]),
  ...nextConfig,
];
