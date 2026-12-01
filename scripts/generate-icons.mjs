#!/usr/bin/env node

/**
 * ZJKVM icon sync — the PWA suite comes from ZJDesign (the family's single
 * favicon source; scripts/rasterize-favicons.mjs renders it). Copies the
 * KVM PNG suite into the served assets:
 *   public/icons/icon-192.png            transparent glyph (PWA any)
 *   public/icons/icon-512.png            transparent glyph (PWA any)
 *   public/icons/icon-maskable-512.png   warm paper ground, 80% safe zone
 *   public/apple-touch-icon.png          warm paper ground, full-bleed 180
 * Run: pnpm icons (requires @hezhijie0327/zjdesign >= the release that
 * ships favicons/png/).
 */

import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "icons");

const require = createRequire(import.meta.url);
const favicons = join(dirname(require.resolve("@hezhijie0327/zjdesign/package.json")), "dist", "favicons");
const suite = join(favicons, "png", "kvm");

mkdirSync(OUT, { recursive: true });
copyFileSync(join(suite, "icon-192.png"), join(OUT, "icon-192.png"));
copyFileSync(join(suite, "icon-512.png"), join(OUT, "icon-512.png"));
copyFileSync(join(suite, "icon-maskable-512.png"), join(OUT, "icon-maskable-512.png"));
copyFileSync(join(suite, "apple-touch-icon.png"), join(HERE, "..", "public", "apple-touch-icon.png"));
copyFileSync(join(favicons, "kvm.svg"), join(HERE, "..", "public", "favicon.svg"));
console.log(`icons synced from ZJDesign to ${OUT}`);
