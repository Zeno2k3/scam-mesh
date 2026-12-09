import { mkdirSync } from 'node:fs';
import { build } from 'esbuild';
import { copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Bundles the real apps/web/src/bus code (unchanged) into a tiny harness page.
export default async function setup() {
  const here = dirname(fileURLToPath(import.meta.url));
  const out = join(here, 'dist', 'harness');
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: [join(here, 'harness', 'entry.ts')],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outfile: join(out, 'entry.js'),
    logLevel: 'warning',
  });
  copyFileSync(join(here, 'harness', 'index.html'), join(out, 'index.html'));
}
