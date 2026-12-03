import { THEME_BOOTSTRAP } from "@hezhijie0327/zjdesign/hooks";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    // the family theme bootstrap, injected from the package (no hand-maintained fork)
    {
      name: "zjdesign-theme-bootstrap",
      transformIndexHtml(html) {
        return html.replace("<!-- zjdesign:theme-bootstrap -->", `<script>${THEME_BOOTSTRAP}</script>`);
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    // a linked ZJDesign checkout carries its own react copies (its dev deps);
    // force the app's single instance so `pnpm link ../ZJDesign` can't split React
    dedupe: ["react", "react-dom"],
  },
  server: {
    port: 3010,
  },
  build: {
    target: "es2022",
    reportCompressedSize: true,
    // the package's optional peers (STL viewer / mermaid diagrams) — this app
    // never renders them, so the dynamic imports stay unresolved-at-rest
    rollupOptions: { external: ["three", "mermaid"] },
  },
});
