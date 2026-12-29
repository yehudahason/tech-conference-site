import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getPageTitle } from '../src/navigation.ts';

// GitHub Pages serves static files and cannot rewrite SPA routes to index.html.
// Give each known route an entry point while keeping React Router's clean URLs.
const dist = new URL('../dist/', import.meta.url);
const index = await readFile(new URL('index.html', dist), 'utf8');

for (const route of ['schedule', 'speakers']) {
  const directory = new URL(`${route}/`, dist);
  await mkdir(directory, { recursive: true });
  const html = index.replace(/<title>[^<]*<\/title>/, `<title>${getPageTitle(`/${route}`)}</title>`);
  await writeFile(new URL('index.html', directory), html);
}
