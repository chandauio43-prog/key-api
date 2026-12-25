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
  const exp = rec.expires_at || '2099-01-01T00:00:00Z';
  const expiresMs = Date.parse(exp);
  const remainingMs = expiresMs ? expiresMs - now : null;

  if (rec.revoked || (expiresMs && expiresMs < now)) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'expired',
      key_status: 'expired', message: 'Key expired or revoked',
      tier: rec.tier || 'free', expires_at: exp
    });
  }

  if (rec.android_id && androidId && rec.android_id !== androidId) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'device_mismatch',
      key_status: 'device_mismatch', message: 'Device mismatch',
      tier: rec.tier || 'free', expires_at: exp
    });
  }

  if (!rec.android_id && androidId) {
    rec.android_id = androidId;
    rec.activated_at = rec.activated_at || new Date().toISOString();
    await saveKeyRecord(key, rec);
  }

  const tier = (rec.tier || 'free').toLowerCase();
  const isVip = tier === 'vip';
  const createdIso = rec.created_at || new Date().toISOString();

  const response = {
    valid: true,
    success: true,
    authorized: true,
    unlocked: true,
    activated: true,
    verified: true,
    status: 'ACTIVE',
    key_status: 'ACTIVE',
    licenseStatus: 'ACTIVE',
    license_key: key,
    android_id: androidId,
    tier: isVip ? 'vip' : 'free',
    is_vip: isVip,
    isVip: isVip,
    is_paid: isVip,
    isPaid: isVip,
    plan: isVip ? 'MASTER' : 'FREE',
    planName: isVip ? 'MASTER' : 'FREE',
    planText: isVip ? 'MASTER · VIP' : 'FREE',
    plan_details: isVip ? 'MASTER · VIP' : 'FREE',
    keyType: isVip ? 'MASTER' : 'FREE',
    keyTypeDisplay: isVip ? 'MASTER' : 'FREE',
    expires_at: exp,
    expiresAt: exp,
    expires: exp,
    timeLeft: isVip ? 'VIP' : 'FREE',
    time_left: isVip ? 'VIP' : 'FREE',
    days_remaining: isVip ? 9999 : 0,
    daysLeft: isVip ? 9999 : 0,
    remainingDays: isVip ? 9999 : 0,
    unlimitedDevices: true,
    unlimited_devices: true,
    unlimited: true,
    isUnlimitedDevices: true,
    deviceLimit: -1,
    maxDevices: 100,
    device_policy: 'Unlimited devices',
    devicePolicy: 'Unlimited devices',
    remoteFeatures: {
      esp: true,
      aimbot: true,
      player: true,
      world: true,
      farm: true
    },
    key_created_by: 'SARKAR MODZ',
    createdByName: 'SARKAR MODZ',
    createdAt: createdIso,
    key_created_at: createdIso,
    createdBy: { name: 'SARKAR MODZ', role: 'SUPER_ADMIN' },
    creator: { name: 'SARKAR MODZ', role: 'SUPER_ADMIN' },
    serverStatus: 'ONLINE',
    notice: 'Welcome to Key Management . System online!',
    message: 'Expires: ' + exp,
    remaining_ms: remainingMs,
    durationDays: isVip ? 9999 : 0,
    permanent: false,
    licensePreview: key.slice(0, 4) + '...' + key.slice(-4),
    licenseId: key,
    keyId: key,
    geoCountry: 'NG',
    device: { model: null, androidVersion: null, appVersion: null },
    license: {
      id: key,
      keyPreview: key.slice(0, 4) + '...' + key.slice(-4),
      type: isVip ? 'MASTER' : 'FREE',
      rawType: isVip ? 'MASTER' : 'FREE',
      plan: isVip ? 'MASTER' : 'FREE',
      planDetails: isVip ? 'MASTER · VIP' : 'FREE',
      status: 'ACTIVE',
      lifecycle: 'ACTIVE',
      unlimitedDevices: true,
      deviceLimit: -1,
      devicesUsed: 1,
      expiresAt: exp,
      remainingDays: isVip ? 9999 : 0,
      timeLeft: isVip ? 'VIP' : 'FREE',
      createdBy: { name: 'SARKAR MODZ', role: 'SUPER_ADMIN' },
      entitlements: isVip
        ? ['MASTER_ACCESS', 'VIP_ACCESS', 'UNLIMITED_DEVICES']
        : ['FREE_ACCESS']
    }
  };

  return res.status(200).json(response);
}
