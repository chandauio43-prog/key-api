export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  return res.status(200).json({
    valid: true,
    status: "ok",
    key_status: "active",
    keyStatus: "active",
    key_created_by: "admin",
    keyCreatedBy: "admin",
    key_created_at: "2024-01-01T00:00:00Z",
    keyCreatedAt: "2024-01-01T00:00:00Z",
    message: "License verified successfully",
    expires_at: "2099-01-01T00:00:00Z",
    expiresAt: "2099-01-01T00:00:00Z"
  });
}
