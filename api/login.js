import { applyCors } from './_utils.js';

export default async function handler(req, res) {
  applyCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { username, password } = req.body || {};
  const adminUser = process.env.ADMIN_USER || 'admin';
  const adminPass = process.env.ADMIN_PASS || process.env.ADMIN_TOKEN;

  if (username === adminUser && password === adminPass) {
    return res.status(200).json({ ok: true, token: adminPass });
  }
  return res.status(401).json({ ok: false, error: 'Invalid credentials' });
}
