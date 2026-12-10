import type { Hasher } from './hmac.ts';
import { DEMO_CALLERS, DEMO_SEED_INDICATORS } from './seed.ts';
import { prepare, type DemoFixtures } from './store.ts';

/**
 * Hashes and masks the demo callers with the given hasher. For the server and tests only: the web bundle uses
 * precomputed fixtures (apps/web/src/bus/fixtures.ts) so the raw numbers stay out of the built assets.
 */
export async function demoFixtures(hasher: Hasher): Promise<DemoFixtures> {
  return {
    X: await prepare(hasher, 'phone', DEMO_CALLERS.X),
    W: await prepare(hasher, 'phone', DEMO_CALLERS.W),
    seeded: await Promise.all(
      DEMO_SEED_INDICATORS.map(async (s) => ({
        prepared: await prepare(hasher, s.type, s.value),
        scenarioId: s.scenarioId, reporters: s.reporters, hoursAgo: s.hoursAgo, evidence: s.evidence,
      })),
    ),
  };
}
