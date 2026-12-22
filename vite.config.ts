// SPDX-License-Identifier: Apache-2.0
import { createHash } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const OFFLINE_DIR = "dist-offline";
const OFFLINE_FILE = "gpf-sb-offline.html";

/**
 * Pages build: browsers refuse ES-module scripts on file:// pages, so the
 * script is emitted as one classic (IIFE) file loaded with defer. It stays an
 * external file, so the strict Content-Security-Policy needs no 'unsafe-inline'.
 */
function classicScript(): Plugin {
  return {
    name: "gpfsb-classic-script",
    apply: "build",
    enforce: "post",
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin src=/g, "<script defer src=")
        .replace(/<link rel="stylesheet" crossorigin href=/g, '<link rel="stylesheet" href=');
    },
  };
}

/**
 * Dev server only (`npm run dev`): Vite injects styles inline and live-reloads
 * over a WebSocket, which the strict policy in index.html would block. This
 * relaxes the policy for the dev server alone; both builds keep it unchanged.
 */
function devCsp(): Plugin {
  return {
    name: "gpfsb-dev-csp",
    apply: "serve",
    transformIndexHtml(html) {
      return html.replace(
        /(<meta\s+http-equiv="Content-Security-Policy"\s+content=")[^"]*(")/,
        "$1default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' ws: wss:; base-uri 'none'; form-action 'none'$2",
      );
    },
  };
}

/**
 * Offline build: after vite-plugin-singlefile has inlined everything, allow
 * exactly the inlined script and style by their SHA-256 hashes (still no
 * 'unsafe-inline'), allow the embedded fonts (data:), and rename the file.
 */
function offlineCsp(): Plugin {
  let outDir = OFFLINE_DIR;
  return {
    name: "gpfsb-offline-csp",
    apply: "build",
    configResolved(c) {
      outDir = c.build.outDir;
    },
    closeBundle() {
      const src = join(outDir, "index.html");
      let html = readFileSync(src, "utf8");
      const hash = (s: string) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;
      const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => hash(m[1] ?? ""));
      const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => hash(m[1] ?? ""));
      const csp = [
        "default-src 'none'",
        `script-src ${scripts.join(" ")}`,
        `style-src ${styles.join(" ")}`,
        "font-src data:",
        "img-src data:",
        "connect-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
      ].join("; ");
      html = html.replace(/(<meta\s+http-equiv="Content-Security-Policy"\s+content=")[^"]*(")/, `$1${csp}$2`);
      writeFileSync(src, html);
      renameSync(src, join(outDir, OFFLINE_FILE));
    },
  };
}

export default defineConfig(({ mode }) => {
  const offline = mode === "offline";
  return {
    // "./" keeps every asset path relative, so the build works on GitHub Pages
    // sub-paths and when index.html is opened straight from disk (file://).
    base: "./",
    plugins: [react(), tailwindcss(), devCsp(), ...(offline ? [viteSingleFile(), offlineCsp()] : [classicScript()])],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    build: {
      target: "es2022",
      outDir: offline ? OFFLINE_DIR : "dist",
      emptyOutDir: true,
      modulePreload: false,
      cssCodeSplit: false,
      // Pages build: never inline fonts or images as data: URIs (the CSP allows only this origin).
      ...(offline ? {} : { assetsInlineLimit: 0 }),
      chunkSizeWarningLimit: 600,
      rollupOptions: { output: { format: "iife" as const } },
    },
  };
});
