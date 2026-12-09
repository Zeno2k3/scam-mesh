import { demoFixtures, webCryptoHasher } from '@scam-mesh/core';
import { expect, it } from 'vitest';
import { DEMO_FIXTURES } from './fixtures.ts';
import { ILLUSTRATIVE_PEPPER } from './local.ts';

it('precomputed web fixtures match the seed numbers hashed with the local pepper', async () => {
  expect(DEMO_FIXTURES).toEqual(await demoFixtures(webCryptoHasher(ILLUSTRATIVE_PEPPER)));
});
