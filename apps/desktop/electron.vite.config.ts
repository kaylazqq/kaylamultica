import { resolve } from "path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function defineString(value: string | undefined): string {
  return value === undefined ? "undefined" : JSON.stringify(value);
}

const buildTimeDesktopEnv = {
  __MULTICA_DESKTOP_API_URL__: defineString(process.env.MULTICA_DESKTOP_API_URL),
  __MULTICA_DESKTOP_WS_URL__: defineString(process.env.MULTICA_DESKTOP_WS_URL),
  __MULTICA_DESKTOP_APP_URL__: defineString(process.env.MULTICA_DESKTOP_APP_URL),
  __MULTICA_CLI_RELEASE_BASE__: defineString(process.env.MULTICA_CLI_RELEASE_BASE),
  __MULTICA_DESKTOP_DEMO_AUTH_BYPASS__: defineString(
    process.env.MULTICA_DESKTOP_DEMO_AUTH_BYPASS,
  ),
  __MULTICA_DESKTOP_DEMO_AUTH_EMAIL__: defineString(
    process.env.MULTICA_DESKTOP_DEMO_AUTH_EMAIL,
  ),
  __MULTICA_DESKTOP_DEMO_AUTH_CODE__: defineString(
    process.env.MULTICA_DESKTOP_DEMO_AUTH_CODE,
  ),
};

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    define: buildTimeDesktopEnv,
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    define: buildTimeDesktopEnv,
  },
  renderer: {
    define: buildTimeDesktopEnv,
    server: {
      // Allow parallel worktrees to run `pnpm dev:desktop` side-by-side
      // (e.g. Multica Canary alongside a primary checkout) by overriding
      // the renderer port via env. Falls back to 5173 for the common case.
      port: Number(process.env.DESKTOP_RENDERER_PORT) || 5173,
      strictPort: true,
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": resolve("src/renderer/src"),
      },
      dedupe: ["react", "react-dom", "@tanstack/react-query"],
    },
  },
});
