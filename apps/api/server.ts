import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.ts';

const port = Number(process.env.PORT ?? 3001);
let pepper = process.env.INDICATOR_PEPPER;
if (!pepper) {
  // Safe for the demo: the store is in memory, so a per-process pepper loses nothing.
  pepper = randomBytes(32).toString('hex');
  console.warn('INDICATOR_PEPPER is not set; using a random per-process pepper');
}

const app = await buildApp({
  pepper,
  demoMode: process.env.DEMO_MODE === '1',
  staticDir: fileURLToPath(new URL('../web/dist', import.meta.url)),
});
await app.listen({ port, host: '127.0.0.1' });
console.log(`api listening on http://127.0.0.1:${port}`);
