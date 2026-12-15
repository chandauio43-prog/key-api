import { neon } from '@neondatabase/serverless';

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.DATABASE_URL_POSTGRES_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.DATABASE_URL_DATABASE_URL ||
  process.env.POSTGRES_URL ||
  Object.entries(process.env).find(([k, v]) =>
    k.startsWith('DATABASE_URL_') && typeof v === 'string' && v.startsWith('postgres')
  )?.[1];

const sql = neon(dbUrl);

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

let tableReady = false;

async function ensureTable() {
  if (tableReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS licenses (
      key TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      android_id TEXT DEFAULT '',
      revoked BOOLEAN DEFAULT FALSE,
      activated_at TEXT DEFAULT '',
      tier TEXT DEFAULT 'free'
    )
  `;
  await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'free'`;
  tableReady = true;
}

export async function getKeyRecord(key) {
  await ensureTable();
  const rows = await sql`SELECT * FROM licenses WHERE key = ${key}`;
  return rows[0] || null;
}

export async function saveKeyRecord(key, record) {
  await ensureTable();
  await sql`
    INSERT INTO licenses (key, created_at, expires_at, android_id, revoked, activated_at, tier)
    VALUES (
      ${key},
      ${record.created_at},
      ${record.expires_at},
      ${record.android_id || ''},
      ${Boolean(record.revoked)},
      ${record.activated_at || ''},
      ${record.tier || 'free'}
    )
    ON CONFLICT (key) DO UPDATE SET
      expires_at = EXCLUDED.expires_at,
      android_id = EXCLUDED.android_id,
      revoked = EXCLUDED.revoked,
      activated_at = EXCLUDED.activated_at,
      tier = EXCLUDED.tier
  `;
}

export async function deleteKeyRecord(key) {
  await ensureTable();
  await sql`DELETE FROM licenses WHERE key = ${key}`;
}

export async function listKeys() {
  await ensureTable();
  const rows = await sql`SELECT * FROM licenses ORDER BY created_at DESC`;
  return rows.map(r => ({
    key: r.key,
    created_at: r.created_at,
    expires_at: r.expires_at,
    android_id: r.android_id || '',
    revoked: Boolean(r.revoked),
    activated_at: r.activated_at || '',
    tier: r.tier || 'free'
  }));
}
