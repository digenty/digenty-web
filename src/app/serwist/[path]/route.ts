import { spawnSync } from "node:child_process";
import { createSerwistRoute } from "@serwist/turbopack";

// Build machines don't always have git (stdout is then null), and a crash here takes the whole service worker file down.
const revision =
  process.env.VERCEL_GIT_COMMIT_SHA || spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim() || crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: "src/app/sw.ts",
  useNativeEsbuild: true,
  additionalPrecacheEntries: [{ url: "/~offline", revision }],
});
