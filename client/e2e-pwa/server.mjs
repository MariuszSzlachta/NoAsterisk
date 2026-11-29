import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';

const root = resolve('dist');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};
let build = 'A';
let intent;
let envelope;
let requests = [];
let signedIn = false;
let snapshot;
const serverShare = Buffer.alloc(32, 7).toString('base64');
const json = (response, status, value) => {
  response.writeHead(status, {
    'content-type': 'application/json',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(value));
};
const readJson = async (request) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString() || '{}');
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/__fixture/reset' && request.method === 'POST') {
    build = 'A';
    intent = undefined;
    envelope = undefined;
    requests = [];
    signedIn = false;
    snapshot = undefined;
    response.writeHead(204).end();
    return;
  }
  if (url.pathname === '/__fixture/build' && request.method === 'POST') {
    const value = await readJson(request);
    if (value.build !== 'A' && value.build !== 'B') {
      response.writeHead(400).end();
      return;
    }
    build = value.build;
    response.writeHead(204).end();
    return;
  }
  if (url.pathname === '/__fixture/requests') {
    json(response, 200, requests);
    return;
  }
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    requests.push({ path: url.pathname, method: request.method });
    const path = url.pathname;
    if (path === '/api/auth/refresh' && !signedIn) {
      json(response, 401, { code: 'UNAUTHENTICATED' });
      return;
    }
    if (path === '/api/auth/login' || path === '/api/auth/refresh') {
      signedIn = true;
      json(response, 200, {
        accessToken: 'synthetic-token',
        user: {
          id: 'user-e2e',
          email: 'member@budget.local',
          role: 'Member',
          workspaceId: 'workspace-e2e',
        },
      });
      return;
    }
    if (path === '/api/users/me') {
      json(response, 200, {
        id: 'user-e2e',
        email: 'member@budget.local',
        displayName: 'E2E User',
        role: 'Member',
        workspaceId: 'workspace-e2e',
        createdAt: '2026-01-01T00:00:00.000Z',
        preferences: { language: 'pl', currency: 'PLN', theme: 'dark' },
      });
      return;
    }
    if (path === '/api/users/me/vault/bootstrap') {
      const identity = {
        deviceId: url.searchParams.get('deviceId') ?? 'e2e-device',
        protocolVersion: 2,
        cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      };
      json(
        response,
        200,
        envelope
          ? {
              ...identity,
              status: 'available',
              vaultId: intent.vaultId,
              keyId: intent.keyId,
              securityProfile: 'standard',
              deviceEnvelope: envelope,
            }
          : { ...identity, status: 'empty' },
      );
      return;
    }
    if (path.endsWith('/vault/enrollment/v2/prepare')) {
      const body = await readJson(request);
      const now = Date.now();
      intent = {
        ...body.intent,
        accountId: 'user-e2e',
        workspaceId: 'workspace-e2e',
        challenge: 'e'.repeat(43),
        createdAt: now,
        expiresAt: now + 60000,
        deviceEnvelope: '{}',
      };
      json(response, 200, { intent, serverShare });
      return;
    }
    if (path.endsWith('/vault/enrollment/v2/finalize')) {
      envelope = (await readJson(request)).deviceEnvelope;
      response.writeHead(204).end();
      return;
    }
    if (path.endsWith('/vault/enrollment/v2/confirm')) {
      response.writeHead(204).end();
      return;
    }
    if (path.endsWith('/vault/server-share')) {
      json(response, 200, {
        serverShare,
        expiresAt: '2099-01-01T00:00:00.000Z',
      });
      return;
    }
    if (path.includes('/vault/sync/')) {
      if (request.method === 'GET') {
        json(
          response,
          200,
          snapshot ? { status: 'available', snapshot } : { status: 'empty' },
        );
      } else {
        snapshot = await readJson(request);
        json(response, 200, {
          status: 'saved',
          revision: snapshot.revision,
          envelopeHash: snapshot.envelopeHash,
        });
      }
      return;
    }
    json(response, 401, { code: 'UNAUTHENTICATED' });
    return;
  }
  const file = resolve(join(root, decodeURIComponent(url.pathname)));
  if (file !== root && !file.startsWith(`${root}/`)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const target = extname(file) ? file : join(root, 'index.html');
    let body = await readFile(target);
    if (
      build === 'B' &&
      (url.pathname === '/offline.html' || url.pathname === '/sw.js')
    ) {
      const original = await readFile(join(root, 'offline.html'));
      const changed = Buffer.from(
        original
          .toString()
          .replace('You are offline', 'You are offline — build B'),
      );
      if (url.pathname === '/offline.html') body = changed;
      else {
        const oldRevision = createHash('md5').update(original).digest('hex');
        const newRevision = createHash('md5').update(changed).digest('hex');
        body = Buffer.from(body.toString().replace(oldRevision, newRevision));
      }
    }
    response.writeHead(200, {
      'content-type': types[extname(target)] ?? 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(4179, '127.0.0.1');
