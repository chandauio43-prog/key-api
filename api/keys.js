import {
  applyCors, isAdmin, listKeys,
  deleteKeyRecord, saveKeyRecord, getKeyRecord
} from './_utils.js';

export default async function handler(req, res) {
  applyCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    const keys = await listKeys();
    return res.status(200).json({ keys });
  }

  if (req.method === 'POST') {
    const { action, key, tier, expires_at } = req.body || {};
    if (!key) return res.status(400).json({ error: 'Missing key' });

    const rec = await getKeyRecord(key);
    if (!rec) return res.status(404).json({ error: 'Key not found' });

    if (action === 'revoke') {
      rec.revoked = true;
      await saveKeyRecord(key, rec);
      return res.status(200).json({ key, ...rec });
    }
    if (action === 'unrevoke') {
      rec.revoked = false;
      await saveKeyRecord(key, rec);
      return res.status(200).json({ key, ...rec });
    }
    if (action === 'set-tier') {
      rec.tier = String(tier).toLowerCase() === 'vip' ? 'vip' : 'free';
      await saveKeyRecord(key, rec);
      return res.status(200).json({ key, ...rec });
    }
    if (action === 'set-expiry') {
      rec.expires_at = expires_at || '2099-01-01T00:00:00Z';
      await saveKeyRecord(key, rec);
      return res.status(200).json({ key, ...rec });
    }
    if (action === 'reset-device') {
      rec.android_id = '';
      rec.activated_at = '';
      await saveKeyRecord(key, rec);
      return res.status(200).json({ key, ...rec });
    }
    if (action === 'delete') {
      await deleteKeyRecord(key);
      return res.status(200).json({ deleted: key });
    }
    return res.status(400).json({ error: 'Unknown action' });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
