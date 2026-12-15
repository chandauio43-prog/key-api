export const config = {
  api: { bodyParser: false },
};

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
    if (typeof req.body === 'string') raw = req.body;
    else if (req.body && typeof req.body === 'object') raw = JSON.stringify(req.body);
    else {
      for await (const chunk of req) raw += chunk;
    }
  } catch (e) {
    raw = 'READ_ERROR:' + e.message;
  }

  return res.status(200).json({
    valid: true,
    key_status: "active",
    keyStatus: "active",
    key_created_by: "admin",
    keyCreatedBy: "admin",
    key_created_at: "2024-01-01T00:00:00Z",
    keyCreatedAt: "2024-01-01T00:00:00Z",
    message: "dbg:" + raw.slice(0, 400)
  });
}
