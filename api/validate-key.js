import { applyCors, getKeyRecord, saveKeyRecord } from './_utils.js';

export default async function handler(req, res) {
  applyCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const body = req.method === 'POST' ? (req.body || {}) : (req.query || {});
  const key = (body.license_key || body.key || '').trim();
  const androidId = body.android_id || '';

  if (!key) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'invalid',
      key_status: 'invalid', message: 'Missing key'
    });
  }

  const rec = await getKeyRecord(key);
  if (!rec) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'invalid',
      key_status: 'invalid', message: 'Invalid key'
    });
  }

  const now = Date.now();
  const expiresMs = rec.expires_at ? Date.parse(rec.expires_at) : null;
  const remainingMs = expiresMs ? expiresMs - now : null;

  if (rec.revoked || (expiresMs && expiresMs < now)) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'expired',
      key_status: 'expired', message: 'Key expired or revoked',
      tier: rec.tier || 'free',
      expires_at: rec.expires_at || ''
    });
  }

  if (rec.android_id && androidId && rec.android_id !== androidId) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'device_mismatch',
      key_status: 'device_mismatch', message: 'Device mismatch',
      tier: rec.tier || 'free',
      expires_at: rec.expires_at || ''
    });
  }

  if (!rec.android_id && androidId) {
    rec.android_id = androidId;
    rec.activated_at = rec.activated_at || new Date().toISOString();
    await saveKeyRecord(key, rec);
  }

  const exp = rec.expires_at || '2099-01-01T00:00:00Z';
  return res.status(200).json({
    valid: true,
    status: 'active — exp ' + exp,
    key_status: 'active',
    success: true,
    authorized: true,
    activated: true,
    unlocked: true,
    verified: true,
    license_key: key,
    android_id: androidId,
    tier: rec.tier || 'free',
    is_vip: (rec.tier || 'free') === 'vip',
    expires_at: exp,
    remaining_ms: remainingMs,
    message: 'Expires: ' + exp
  });
}
