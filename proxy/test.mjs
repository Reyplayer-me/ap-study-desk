import worker from './worker.js';
import assert from 'node:assert/strict';
const O = 'https://ap-study-desk-math.vercel.app';
const env = { GEMINI_API_KEY: 'SECRET' };
const calls = []; let mode = 'ok';
globalThis.fetch = async (url, init) => {
  const b = JSON.parse(init.body); calls.push({ url, auth: init.headers.Authorization, model: b.model, b });
  if (mode === '503first' && b.model === 'gemini-2.5-flash') return new Response('busy', { status: 503 });
  return new Response('data: {"ok":true}\n\n', { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
};
const req = (o = {}) => new Request('https://proxy.example/v1/chat/completions', { method: 'POST', headers: { Origin: O, 'Content-Type': 'application/json', Authorization: 'Bearer VISITOR', 'CF-Connecting-IP': o.ip || '1.1.1.1', ...(o.headers||{}) }, body: o.body ?? JSON.stringify({ model: 'gpt-expensive', messages: [{ role: 'user', content: 'hi' }], stream: true, max_tokens: 999999 }) });
const t = (name, fn) => fn().then(() => console.log('ok  ', name), (e) => { console.log('FAIL', name, e.message); process.exitCode = 1; });

await t('preflight allowed origin', async () => { const r = await worker.fetch(new Request('https://proxy.example/v1/chat/completions', { method: 'OPTIONS', headers: { Origin: O } }), env); assert.equal(r.status, 204); assert.equal(r.headers.get('Access-Control-Allow-Origin'), O); });
await t('other origin refused', async () => { const r = await worker.fetch(req({ headers: { Origin: 'https://evil.example' } }), env); assert.equal(r.status, 403); assert.equal(calls.length, 0); });
await t('forces our model + cap, hides visitor auth, uses secret', async () => { const r = await worker.fetch(req(), env); assert.equal(r.status, 200); const c = calls.at(-1); assert.equal(c.model, 'gemini-2.5-flash'); assert.equal(c.auth, 'Bearer SECRET'); assert.equal(c.b.max_tokens, 2048); assert.equal(r.headers.get('Access-Control-Allow-Origin'), O); assert.equal(await r.text(), 'data: {"ok":true}\n\n'); });
await t('retries on 503 with lite model', async () => { mode = '503first'; calls.length = 0; const r = await worker.fetch(req({ ip: '2.2.2.2' }), env); assert.equal(r.status, 200); assert.deepEqual(calls.map(c => c.model), ['gemini-2.5-flash', 'gemini-2.5-flash-lite']); mode = 'ok'; });
await t('rate limit after 20/min', async () => { let last; for (let i = 0; i < 22; i++) last = await worker.fetch(req({ ip: '3.3.3.3' }), env); assert.equal(last.status, 429); assert.equal(last.headers.get('Access-Control-Allow-Origin'), O); });
await t('bad body / wrong path / no key', async () => { assert.equal((await worker.fetch(req({ ip: '4.4.4.4', body: 'nope' }), env)).status, 400); assert.equal((await worker.fetch(new Request('https://proxy.example/v1/models', { method: 'POST', headers: { Origin: O } }), env)).status, 404); assert.equal((await worker.fetch(req({ ip: '5.5.5.5' }), {})).status, 500); });
