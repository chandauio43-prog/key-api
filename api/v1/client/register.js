import crypto from 'crypto';
import { applyCors, getKeyRecord, saveKeyRecord } from '../../_utils.js';

export default async function handler(req, res) {
  applyCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = req.body || {};
  const deviceId = (body.deviceId || '').trim();
  const deviceSecret = body.deviceSecret || '';
  const deviceName = body.deviceName || '';
  const platform = body.platform || 'android';
  const appVersion = body.appVersion || '';
  const osVersion = body.osVersion || '';
  const fingerprint = body.fingerprint || '';
  const modName = body.mod || '';
  const modVersion = body.modVersion || '';
  const entryPoint = body.entryPoint || '';
  console.log('KG_BODY ' + JSON.stringify(body));

  if (!deviceId) {
    return res.status(200).json({
      error: { code: 'MISSING_DEVICE_ID', message: 'deviceId required',
        details: { requiresKey: true, loginRequired: true, loginReason: 'missing_device', popupMessage: 'Enter a license key', contactMessage: 'Enter a license key' } },
      requiresKey: true, loginRequired: true, blocked: true,
      popupMessage: 'Enter a license key', contactMessage: 'Enter a license key'
    });
  }

  const rec = await getKeyRecord(deviceId);
  if (!rec) {
    return res.status(200).json({
      error: { code: 'INVALID_KEY', message: 'License key not found',
        details: { requiresKey: true, loginRequired: true, loginReason: 'invalid_key', popupMessage: 'Invalid license key', contactMessage: 'Invalid license key' } },
      requiresKey: true, loginRequired: true, blocked: true,
      popupMessage: 'Invalid license key', contactMessage: 'Invalid license key'
    });
  }

  const now = Date.now();
  const exp = rec.expires_at ? Date.parse(rec.expires_at) : null;
  if (rec.revoked || (exp && exp < now)) {
    return res.status(200).json({
      error: { code: 'EXPIRED', message: 'License expired or revoked',
        details: { requiresKey: true, loginRequired: true, loginReason: 'expired', popupMessage: 'License expired', contactMessage: 'License expired' } },
      requiresKey: true, loginRequired: true, blocked: true,
      popupMessage: 'License expired', contactMessage: 'License expired'
    });
  }

  // Bind deviceSecret to the record on first register (optional)
  if (!rec.android_id && deviceSecret) {
    rec.android_id = deviceSecret;
    rec.activated_at = rec.activated_at || new Date().toISOString();
    await saveKeyRecord(deviceId, rec);
  }

  const expiresMs = exp || Date.parse('2099-01-01T00:00:00Z');
  const remainingMs = Math.max(0, expiresMs - now);
  const licId = 'lic_' + crypto.randomUUID();
  const tier = (rec.tier || 'free').toLowerCase();
  const isVip = tier === 'vip';
  const planStr = isVip ? 'premium' : 'free';
  const planLabel = isVip ? 'Premium' : 'Free';

  // JWT-shaped token — signature not verified by client
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'topaz-kg' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    iss: 'keygate', aud: 'licensed-app', sub: deviceId, lid: licId,
    plan: planStr, trial: false,
    st: now, lx: expiresMs, rev: 1, ctr: 1,
    dn: deviceName, rg: 'NG',
    iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + 86400,
    jti: crypto.randomUUID()
  })).toString('base64url');
  const token = `${header}.${payload}.AAAA`;

  const licObj = {
    id: licId,
    kind: planStr,
    multiDevice: true,
    plan: planStr,
    planLabel: planLabel,
    trial: false,
    status: 'bound',
    startsAt: now,
    expiresAt: expiresMs,
    remainingMs: remainingMs,
    label: planLabel,
    forceEndedAt: null,
    offlineFirstSeenAt: null,
    offlineGraceUntil: now + 86400000,
    registeredViaOfflineGrace: false
  };

  return res.status(200).json({
    registered: true,
    requiresKey: false,
    loginRequired: false,
    loginReason: null,
    blocked: false,
    trial: licObj,
    token,
    publicKey: 'topaz-dummy',
    keyId: 'topaz-kg',
    deviceSecret: rec.android_id || deviceSecret || crypto.randomBytes(16).toString('hex'),
    downMessage: '',
    popupMessage: '',
    offlineGraceUntil: now + 86400000,
    license: licObj,
    device: {
      deviceId, deviceName,
      deviceModel: '', manufacturer: '',
      userAgent: 'KeyGate-N3X/patch3d',
      gpsLat: null, gpsLon: null, gpsAt: null,
      ipHistory: [],
      platform, appVersion, osVersion,
      region: { country: 'NG', countryCode: 'NG', region: '', state: '', city: '', lat: 0, lon: 0, ip: '' },
      status: 'active',
      trialIssued: true, trialLicenseId: licId,
      ip: '', lastIp: '',
      createdAt: now, lastSeenAt: now, lastHeartbeatAt: now,
      launchCount: 0, deniedLaunchCount: 0,
      firstLaunchAt: null, lastLaunchAt: null, lastAttemptAt: null,
      lastLaunchAllowed: null, lastDenyReason: null, lastDeniedAt: null,
      mod: modName, modVersion, entryPoint,
      lastModAt: null,
      lastLaunchAppVersion: '', lastLaunchOsVersion: '', lastLaunchPlatform: ''
    },
    notifications: [],
    notificationSchedule: {
      nextAt: expiresMs - 259200000,
      thresholdsMs: [259200000, 86400000, 21600000, 3600000]
    },
    serverTime: now,
    heartbeatAfterMs: 300000,
    tokenTtlHours: 24,
    offlineUntil: now + 86400000
  });
}
