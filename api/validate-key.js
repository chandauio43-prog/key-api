export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  const body = req.body || {};
  const licenseKey = body.license_key || "UNKNOWN";
  const androidId = body.android_id || "UNKNOWN";
  const now = new Date().toISOString();

  return res.status(200).json({
    valid: true,
    isValid: true,
    is_valid: true,
    success: true,
    ok: true,
    authorized: true,
    activated: true,
    unlocked: true,
    verified: true,
    status: "active",
    key_status: "active",
    keyStatus: "active",
    key_created_by: "admin",
    keyCreatedBy: "admin",
    key_created_at: now,
    keyCreatedAt: now,
    license_key: licenseKey,
    licenseKey: licenseKey,
    android_id: androidId,
    androidId: androidId,
    expires_at: "2099-01-01T00:00:00Z",
    expiresAt: "2099-01-01T00:00:00Z",
    expires: "2099-01-01T00:00:00Z",
    expires_in: 3153600000,
    expiresIn: 3153600000,
    plan: "VIP",
    tier: "vip"
  });
}
