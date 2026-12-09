// Minimal FAKE fixture for numbers X and W only; the full seed is T-049-2.
// Patterned values chosen to be obviously fake. Illustration data, never use for real people.
export const DEMO_CALLERS = {
  X: '0900 000 001', // seeded with 2 reporting devices (SUSPICIOUS)
  W: '0900 000 002', // no reports (UNKNOWN)
} as const;

export const SEED_X_REPORTERS = ['seed-device-1', 'seed-device-2'];
