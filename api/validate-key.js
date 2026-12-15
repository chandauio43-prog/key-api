export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  let raw = '';
  try {
    for await (const chunk of req) raw += chunk;
  } catch (e) {}

  const short = raw.replace(/"/g, "'").slice(0, 120);

  return res.status(200).json({
    valid: true,
    status: "active",
    key_status: "active",
    keyStatus: "active",
    key_created_by: "admin",
    keyCreatedBy: "admin",
    key_created_at: "2024-01-01T00:00:00Z",
    keyCreatedAt: "2024-01-01T00:00:00Z",
    expires_at: "2099-01-01T00:00:00Z",
    expiresAt: "2099-01-01T00:00:00Z",
    message: "dbg:" + short
  });
}
