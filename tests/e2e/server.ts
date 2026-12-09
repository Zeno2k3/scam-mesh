// Test wrapper around the real buildApp(); serves the harness bundle same-origin.
import { buildApp } from '../../apps/api/app.ts';

const app = await buildApp({
  pepper: 'e2e-pepper',
  demoMode: process.env.DEMO_MODE !== '0',
  staticDir: process.env.STATIC_DIR,
  agentStepMs: Number(process.env.AGENT_STEP_MS ?? 300),
  heartbeatMs: Number(process.env.HEARTBEAT_MS ?? 15000),
});
app.get('/__test/drop', async () => {
  app.dropStreams();
  return { ok: true };
});
await app.listen({ port: Number(process.env.PORT), host: '127.0.0.1' });
console.log('LISTENING');
