import { copyFile, mkdir } from 'node:fs/promises';

// GitHub Pages serves static files and cannot rewrite SPA routes to index.html.
// Give each known route an entry point while keeping React Router's clean URLs.
const dist = new URL('../dist/', import.meta.url);
const index = new URL('index.html', dist);

for (const route of ['schedule', 'speakers']) {
  const directory = new URL(`${route}/`, dist);
  await mkdir(directory, { recursive: true });
  await copyFile(index, new URL('index.html', directory));
}
