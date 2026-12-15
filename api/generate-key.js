import { applyCors, isAdmin, generateKey, saveKeyRecord } from './_utils.js';

export default async function handler(req, res) {
  applyCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const {
    prefix = 'SIGMA',
    expires_at = '2099-01-01T00:00:00Z',
    android_id = '',
    count = 1,
    tier = 'free'
  } = req.body || {};

  const safeTier = String(tier).toLowerCase() === 'vip' ? 'vip' : 'free';
  const n = Math.min(Math.max(parseInt(count, 10) || 1, 1), 50);
  const created = [];

  for (let i = 0; i < n; i++) {
    const key = generateKey(prefix);
    const record = {
      created_at: new Date().toISOString(),
      expires_at,
      android_id,
      revoked: false,
      tier: safeTier
    };
    await saveKeyRecord(key, record);
    created.push({ key, ...record });
  }

  return res.status(200).json({ generated: created });
}
