import type { DemoFixtures } from '@scam-mesh/core';

/**
 * Hashed + masked forms of the fake demo callers X and W (see packages/core/src/seed.ts), computed with
 * ILLUSTRATIVE_PEPPER from local.ts. Kept as literals so the raw numbers do not ship in the built web assets.
 * fixtures.test.ts fails if they drift from the seed or the pepper: regenerate them with demoFixtures().
 */
export const DEMO_FIXTURES: DemoFixtures = {
  X: { type: 'phone', hash: 'dc61efcbceb8c27333d9e49bbb98275fab272e71283f1946692d5207f9ab56c7', masked: '09x xxx x001' },
  W: { type: 'phone', hash: 'cc67d11ae56f56d2d1093305aec8fe7c34fd993bb44cee144a1e178a09dd5f4f', masked: '09x xxx x002' },
};
