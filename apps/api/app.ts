// Demo server: in-memory store, HTTP + SSE. Request logging stays off so raw values never reach any log.
import { createHmac } from 'node:crypto';
import { existsSync } from 'node:fs';
import fastifyStatic from '@fastify/static';
import {
  approve, assertSlot, BusError, DEFAULT_AGENT_STEP_MS, incomingCall, isValidDeviceId, lookup, parseSignal, playAgent, prepare,
  prepareReport, propose, recentAlerts, report, seedState, simulatedReport, demoFixtures, trending,
  type BusEvent, type Device, type Hasher, type IndicatorType, type Prepared, type ReportInput, type ReportResult,
  type ScenarioId,
} from '@scam-mesh/core';
import fastify, { type FastifyReply, type FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    dropStreams(): void;
  }
}

const MAX_STREAMS = 50;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export function nodeHasher(pepper: string): Hasher {
  return async (type, normalized) => createHmac('sha256', pepper).update(`${type}|${normalized}`).digest('hex');
}

export interface AppOptions {
  pepper: string;
  demoMode?: boolean;
  staticDir?: string;
  heartbeatMs?: number;
  agentStepMs?: number;
}

interface Client extends Device {
  res: FastifyReply['raw'];
}

function isLocalUrl(url: string): boolean {
  try {
    return LOCAL_HOSTS.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

function body(request: FastifyRequest): Record<string, unknown> {
  const value = request.body;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BusError('INVALID_INPUT');
  return value as Record<string, unknown>;
}

export async function buildApp(options: AppOptions) {
  const app = fastify({ logger: false, bodyLimit: 8 * 1024 });
  const hasher = nodeHasher(options.pepper);
  const clients = new Set<Client>();
  const fixtures = await demoFixtures(hasher);
  let state = await seedState(fixtures);
  let cancelAgent: (() => void) | null = null;

  function write(client: Client, event: BusEvent) {
    const id = event.type === 'alert' ? `id: ${event.alert.id}\n` : '';
    client.res.write(`${id}event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  }
  const broadcast = (event: BusEvent) => clients.forEach((c) => write(c, event));
  const toSlot = (slot: string, event: BusEvent) =>
    clients.forEach((c) => c.role === 'phone' && c.slot === slot && write(c, event));
  const phoneIds = () => new Set([...clients].filter((c) => c.role === 'phone').map((c) => c.deviceId));
  const broadcastPresence = () => broadcast({ type: 'presence', phones: phoneIds().size });

  function submit(input: Prepared & { scenarioId: ScenarioId }, reporterId: string): ReportResult {
    const outcome = report(state, input, reporterId);
    let notifiedDevices = 0;
    const { alert } = outcome;
    if (alert) {
      notifiedDevices = [...phoneIds()].filter((id) => id !== reporterId).length;
      clients.forEach((c) => write(c, { type: 'alert', alert, popup: c.deviceId !== reporterId }));
    }
    if (outcome.trending) broadcast({ type: 'trending', trending: outcome.trending });
    return { ...outcome.result, notifiedDevices };
  }

  // Localhost only: rejects DNS rebinding and cross-site requests from other web pages.
  app.addHook('onRequest', async (request, reply) => {
    const { host, origin } = request.headers;
    if (!host || !isLocalUrl(`http://${host}`) || (origin !== undefined && !isLocalUrl(origin))) {
      return reply.code(403).send({ code: 'UNAVAILABLE' });
    }
    if (request.url.startsWith('/api/')) reply.header('cache-control', 'no-store');
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof BusError) {
      return reply.code(error.code === 'DEMO_DISABLED' ? 403 : 400).send({ code: error.code, field: error.field });
    }
    // Framework errors may quote the body, so only the code is returned and nothing is logged.
    const status = (error as { statusCode?: number }).statusCode ?? 500;
    if (status < 500) return reply.code(400).send({ code: 'INVALID_INPUT' });
    console.error('internal error');
    return reply.code(500).send({ code: 'UNAVAILABLE' });
  });

  app.post('/api/lookup', async (request) => {
    const { type, value } = body(request);
    const prepared = await prepare(hasher, type as IndicatorType, value as string);
    return lookup(state, prepared);
  });

  app.post('/api/reports', async (request) => {
    const deviceId = request.headers['x-device-id'];
    if (!isValidDeviceId(deviceId)) throw new BusError('INVALID_INPUT', 'deviceId');
    return submit(await prepareReport(hasher, body(request) as unknown as ReportInput), deviceId);
  });

  app.get('/api/alerts', async () => recentAlerts(state));
  app.get('/api/trending', async () => trending(state));

  app.get('/api/stream', (request, reply) => {
    const { deviceId, slot, role } = request.query as Record<string, unknown>;
    if (!isValidDeviceId(deviceId)) throw new BusError('INVALID_INPUT', 'deviceId');
    assertSlot(slot);
    if (role !== 'phone' && role !== 'control') throw new BusError('INVALID_INPUT', 'role');
    if (clients.size >= MAX_STREAMS) return reply.code(500).send({ code: 'UNAVAILABLE' });

    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write(': connected\n\n');
    const client: Client = { deviceId, slot, role, res };
    clients.add(client);
    const heartbeat = setInterval(() => res.write(': ping\n\n'), options.heartbeatMs ?? 15_000);
    res.on('close', () => {
      clearInterval(heartbeat);
      clients.delete(client);
      broadcastPresence();
    });
    broadcastPresence();
  });

  app.register(
    async (demo) => {
      demo.addHook('onRequest', async () => {
        if (!options.demoMode) throw new BusError('DEMO_DISABLED');
      });

      demo.post('/reset', async (_request, reply) => {
        cancelAgent?.();
        cancelAgent = null;
        state = await seedState(fixtures, state.generation + 1);
        broadcast({ type: 'reset' });
        return reply.code(204).send();
      });

      demo.post('/simulate-report', async (request) => {
        const { input, deviceId } = await simulatedReport(fixtures, body(request).key);
        return submit(input, deviceId);
      });

      demo.post('/call', async (request) => {
        const { targetSlot, caller } = body(request);
        assertSlot(targetSlot);
        const call = await incomingCall(state, fixtures, caller);
        toSlot(targetSlot, { type: 'call.incoming', call });
        return { callId: call.callId };
      });

      demo.post('/signal', async (request, reply) => {
        const { targetSlot, signal } = body(request);
        assertSlot(targetSlot);
        toSlot(targetSlot, { type: 'call.signal', signal: parseSignal(signal) });
        return reply.code(204).send();
      });

      demo.post('/agent/run', async (_request, reply) => {
        cancelAgent ??= playAgent(
          options.agentStepMs ?? DEFAULT_AGENT_STEP_MS,
          (step) => {
            const bare = { step: step.step, text: step.text, simulated: step.simulated };
            // Evidence is for the control page only.
            clients.forEach((c) => write(c, { type: 'agent.step', step: c.role === 'control' ? step : bare }));
          },
          () => {
            cancelAgent = null;
            propose(state);
            broadcast({ type: 'trending', trending: trending(state) });
          },
        );
        return reply.code(202).send();
      });

      demo.post('/agent/approve', async (request, reply) => {
        approve(state, body(request).id);
        broadcast({ type: 'trending', trending: trending(state) });
        return reply.code(204).send();
      });
    },
    { prefix: '/api/demo' },
  );

  const serveSpa = options.staticDir !== undefined && existsSync(options.staticDir);
  if (serveSpa) await app.register(fastifyStatic, { root: options.staticDir! });
  app.setNotFoundHandler((request, reply) => {
    if (serveSpa && request.method === 'GET' && !request.url.startsWith('/api/')) return reply.sendFile('index.html');
    return reply.code(404).send({ code: 'UNAVAILABLE' });
  });

  const dropStreams = () => clients.forEach((c) => c.res.end());
  app.addHook('preClose', async () => {
    cancelAgent?.();
    dropStreams();
  });

  // Used by tests to simulate a lost connection.
  app.decorate('dropStreams', dropStreams);
  return app;
}
