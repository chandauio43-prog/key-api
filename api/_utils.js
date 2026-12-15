import { kv } from '@vercel/kv';

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token',
};

export function applyCors(res) {
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));
}

export function isAdmin(req) {
  const token =
    req.headers['x-admin-token'] ||
    (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return Boolean(token && process.env.ADMIN_TOKEN && token === process.env.ADMIN_TOKEN);
}

export function generateKey(prefix = 'SIGMA') {
  const rand = crypto.getRandomValues(new Uint8Array(12));
  const hex = Array.from(rand)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `${prefix}-${hex.match(/.{1,4}/g).join('-')}`;
}

export async function getKeyRecord(key) {
  return await kv.get(`license:${key}`);
}

export async function saveKeyRecord(key, record) {
  await kv.set(`license:${key}`, record);
}

export async function deleteKeyRecord(key) {
  await kv.del(`license:${key}`);
}

export async function listKeys() {
  const keys = await kv.keys('license:*');
  const out = [];
  for (const k of keys) {
    const rec = await kv.get(k);
    if (rec) out.push({ key: k.replace(/^license:/, ''), ...rec });
  }
  return out;
}
