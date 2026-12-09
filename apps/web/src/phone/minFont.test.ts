// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Projector readability guard (SM-053 AC1): no text below 13 px (the "Mô phỏng…" honesty labels must be legible from the back of the room). */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.tsx$/.test(name) && !/\.test\./.test(name) ? [p] : [];
  });
}

describe('minimum font size', () => {
  it('uses no Tailwind text size below 13 px', () => {
    const root = join(import.meta.dirname, '..');
    const bad: string[] = [];
    for (const file of sources(root)) {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(/text-xs\b|text-\[(\d+(?:\.\d+)?)px\]/g)) {
        const size = m[0] === 'text-xs' ? 12 : Number(m[1]);
        if (size < 13) bad.push(`${file}: ${m[0]}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
