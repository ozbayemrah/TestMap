// vite-plugin-cesium's closeBundle hook bakes vite's `base` into the physical
// copy destination (dist/<base>/cesium/...) instead of dist/cesium/..., but the
// <script>/<link> tags it injects reference /<base>/cesium/... relative to the
// deployed site root (which IS dist/). Under a GitHub Pages project subpath
// this makes the Cesium assets 404, so `window.Cesium` never gets defined.
// This relocates them to where the emitted HTML actually expects them.
import fs from 'fs-extra';
import path from 'node:path';
import { GH_PAGES_SUBPATH } from '../gh-pages.config.mjs';

const misplaced = path.join('dist', GH_PAGES_SUBPATH, 'cesium');
const target = path.join('dist', 'cesium');

if (await fs.pathExists(misplaced)) {
  await fs.move(misplaced, target, { overwrite: true });

  const leftoverRoot = path.join('dist', GH_PAGES_SUBPATH);
  const remaining = await fs.readdir(leftoverRoot);
  if (remaining.length === 0) {
    await fs.remove(leftoverRoot);
  }
  console.log(`[fix-cesium-pages-base] moved ${misplaced} -> ${target}`);
}
